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
    const auth = await getPlatformStaffSession("shops:suspend");
    if ("response" in auth) return auth.response;

    const shopId = (await params).id;

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
    });

    if (!shop) {
      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }

    const updatedShop = await prisma.shop.update({
      where: { id: shopId },
      data: { status: ShopStatus.Suspended },
    });

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "shop.suspended",
      entityType: "Shop",
      entityId: shopId,
      metadata: { previousStatus: shop.status },
    });

    return NextResponse.json({
      success: true,
      message: `Shop "${shop.name}" has been suspended.`,
      shop: updatedShop,
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Admin Suspend Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Shop suspension was applied, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    const message = error instanceof Error ? error.message : "Failed to suspend shop";
    console.error("[Admin Suspend Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
