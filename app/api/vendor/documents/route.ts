import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

const FulfillDocSchema = z.object({
  extraDocRequestId: z.string().min(1, "Request ID required"),
  documents: z.array(
    z.object({
      documentType: z.string().trim().min(1).max(40),
      fileUrl: z.string().regex(/^\/api\/uploads\/kyc\/[A-Za-z0-9_-]{1,40}\/[0-9a-f-]{36}\.(pdf|jpg|png|webp)$/),
      fileName: z.string().trim().min(1).max(255),
      fileSize: z.number().int().positive().max(5 * 1024 * 1024),
      mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
    })
  ).min(1, "At least one document must be uploaded"),
});

/**
 * GET /api/vendor/documents
 * Returns all ExtraDocumentRequests for the vendor's shop
 */
export async function GET(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;

    if (!shopId) {
      return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });
    }

    const requests = await prisma.extraDocumentRequest.findMany({
      where: { shopId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, requests });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch document requests";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

/**
 * POST /api/vendor/documents
 * Phase 2.4: Vendor submits documents in response to an ExtraDocumentRequest.
 * Marks the request as "Fulfilled" and attaches the documents to the latest ShopApplication.
 */
export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const body = await request.json();

    const shopId = auth.session.user.shopId;
    if (!shopId) {
      return NextResponse.json({ success: false, error: "Shop identification required" }, { status: 401 });
    }

    const validation = FulfillDocSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { extraDocRequestId, documents } = validation.data;
    if (documents.some((doc) => doc.fileUrl.split("/")[4] !== auth.session.user.id)) {
      return NextResponse.json({ success: false, error: "Uploaded documents must belong to the signed-in account." }, { status: 403 });
    }

    // Verify the ExtraDocumentRequest belongs to this shop and is still Pending
    const docRequest = await prisma.extraDocumentRequest.findFirst({
      where: { id: extraDocRequestId, shopId, status: "Pending" },
    });

    if (!docRequest) {
      return NextResponse.json(
        { success: false, error: "Document request not found or already fulfilled / Codsiga lama helin ama mar hore waa la buuxiyey" },
        { status: 404 }
      );
    }

    if (docRequest.deadline < new Date()) {
      return NextResponse.json(
        { success: false, error: "The deadline for this document request has passed." },
        { status: 409 }
      );
    }

    // Find the latest ShopApplication to attach the documents to
    const latestApp = await prisma.shopApplication.findFirst({
      where: { shopId },
      orderBy: { submittedAt: "desc" },
    });

    if (!latestApp) {
      return NextResponse.json(
        { success: false, error: "No active application found for this shop" },
        { status: 404 }
      );
    }

    const submitted = await prisma.$transaction(async (tx) => {
      const updated = await tx.extraDocumentRequest.updateMany({
        where: {
          id: extraDocRequestId,
          shopId,
          status: "Pending",
          deadline: { gte: new Date() },
        },
        data: { status: "Fulfilled", submittedAt: new Date() },
      });
      if (updated.count !== 1) return false;

      await tx.shopDocument.createMany({
        data: documents.map((doc) => ({
          applicationId: latestApp.id,
          documentType: doc.documentType,
          fileUrl: doc.fileUrl,
          fileName: doc.fileName,
          fileSize: doc.fileSize,
          mimeType: doc.mimeType,
        })),
      });
      return true;
    });
    if (!submitted) {
      return NextResponse.json(
        { success: false, error: "Document request expired or was already fulfilled." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Dukumentiyada si guul leh ayaa loo gudbiyey. Maamulku ayaa dib u eegis ku samayn doona codsigaaga / Documents submitted successfully. Admin will review your application.",
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to submit documents";
    console.error("[Vendor Submit Docs Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
