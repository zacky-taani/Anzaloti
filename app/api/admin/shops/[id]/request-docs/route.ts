import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { ShopStatus } from "@/types";
import { sendExtraDocumentRequestEmail } from "@/lib/email";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

// Schema for extra document request payload
const RequestDocsSchema = z.object({
  reason: z.string().min(5, "Reason must be at least 5 characters"),
  deadline: z.string().refine((d) => !isNaN(Date.parse(d)), { message: "Invalid ISO date" }),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getPlatformStaffSession("shops:request_documents");
    if ("response" in auth) return auth.response;

    const shopId = (await params).id;
    const body = await request.json();
    const validation = RequestDocsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { reason, deadline } = validation.data;
    const deadlineDate = new Date(deadline);

    // Find shop (email & name needed for notification)
    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      select: { email: true, name: true },
    });

    if (!shop) {
      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }

    // Persist ExtraDocumentRequest
    const extraDoc = await prisma.extraDocumentRequest.create({
      data: {
        shopId,
        requestedBy: auth.session.user.id,
        reason,
        deadline: deadlineDate,
      },
    });

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "shop.documents_requested",
      entityType: "Shop",
      entityId: shopId,
      metadata: { requestId: extraDoc.id, deadline: deadlineDate.toISOString(), reason },
    });

    const emailSent = await sendExtraDocumentRequestEmail(shop.email, reason, deadlineDate);

    return NextResponse.json({
      success: true,
      message: emailSent
        ? "Extra document request created and vendor notified"
        : "Extra document request created, but the vendor notification email could not be sent",
      request: extraDoc,
    }, { status: emailSent ? 201 : 202 });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Request Docs Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "The document request was created, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    const msg = error instanceof Error ? error.message : "Failed to create extra document request";
    console.error("[Request Docs Error]", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
