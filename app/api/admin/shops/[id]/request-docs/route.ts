import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { ShopStatus } from "@/types";
import { sendExtraDocumentRequestEmail } from "@/lib/email";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

// Schema for extra document request payload
const RequestDocsSchema = z.object({
  reason: z.string().min(5, "Reason must be at least 5 characters"),
  deadline: z.string().refine((d) => !isNaN(Date.parse(d)), { message: "Invalid ISO date" }),
});

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const auth = await getPlatformStaffSession("shops:request_documents");
    if ("response" in auth) return auth.response;

    const shopId = params.id;
    const body = await request.json();
    const validation = RequestDocsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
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

    const emailSent = await sendExtraDocumentRequestEmail(shop.email, reason, deadlineDate);

    return NextResponse.json({
      success: true,
      message: emailSent
        ? "Extra document request created and vendor notified"
        : "Extra document request created, but the vendor notification email could not be sent",
      request: extraDoc,
    }, { status: emailSent ? 201 : 202 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create extra document request";
    console.error("[Request Docs Error]", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
