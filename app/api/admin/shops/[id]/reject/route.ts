import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { ShopStatus } from "@/types";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

const RejectSchema = z.object({
  reason: z.string().min(5, "Rejection reason must be at least 5 characters"),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getPlatformStaffSession("shops:review");
    if ("response" in auth) return auth.response;

    const shopId = (await params).id;
    const body = await request.json();
    const validation = RejectSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { reason } = validation.data;
    const rejectionTime = new Date();

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      include: { applications: { orderBy: { submittedAt: "desc" }, take: 1 } },
    });

    if (!shop) {
      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }

    const updatedShop = await prisma.shop.update({
      where: { id: shopId },
      data: {
        status: ShopStatus.Rejected,
        rejectionReason: reason,
        rejectedAt: rejectionTime,
      },
    });

    if (shop.applications.length > 0) {
      await prisma.shopApplication.update({
        where: { id: shop.applications[0].id },
        data: {
          status: ShopStatus.Rejected,
          rejectionReason: reason,
          rejectedAt: rejectionTime,
        },
      });
    }

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "shop.rejected",
      entityType: "Shop",
      entityId: shopId,
      metadata: { reason },
    });

    return NextResponse.json({
      success: true,
      message: `Shop "${shop.name}" has been rejected. 7-day cooldown enforced.`,
      shop: updatedShop,
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Admin Reject Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Shop rejection was applied, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    const message = error instanceof Error ? error.message : "Failed to reject shop";
    console.error("[Admin Reject Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
