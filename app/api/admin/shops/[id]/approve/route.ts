import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ShopStatus } from "@/types";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getPlatformStaffSession("shops:review");
    if ("response" in auth) return auth.response;

    const shopId = (await params).id;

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
        status: ShopStatus.Approved,
        rejectionReason: null,
      },
    });

    if (shop.applications.length > 0) {
      await prisma.shopApplication.update({
        where: { id: shop.applications[0].id },
        data: { status: ShopStatus.Approved },
      });
    }

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "shop.approved",
      entityType: "Shop",
      entityId: shopId,
    });

    return NextResponse.json({
      success: true,
      message: `Shop "${shop.name}" has been approved successfully!`,
      shop: updatedShop,
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Admin Approve Audit Error]:", error.cause);
      return NextResponse.json({
        success: false,
        error: "Shop approval was applied, but its audit event was not recorded. Do not retry; contact an administrator.",
      }, { status: 503 });
    }
    const message = error instanceof Error ? error.message : "Failed to approve shop";
    console.error("[Admin Approve Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
