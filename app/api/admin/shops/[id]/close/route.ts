import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { ShopStatus } from "@/types";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { createShopClosurePayoutHoldUntil } from "@/lib/shop-closure";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

const CloseSchema = z.object({
  reason: z.string().trim().min(5, "Mandatory reason required for shop closure (min 5 characters)").max(1000),
}).strict();

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getPlatformStaffSession("shops:close");
    if ("response" in auth) return auth.response;

    const shopId = (await params).id;
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: "Invalid request body." }, { status: 400 });
    }
    const validation = CloseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { reason } = validation.data;

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
    });

    if (!shop) {
      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }
    if (shop.status === ShopStatus.Closed) {
      return NextResponse.json({ success: false, error: "Shop is already closed." }, { status: 409 });
    }

    const now = new Date();
    const payoutHoldUntil = createShopClosurePayoutHoldUntil(now);
    const updatedShop = await prisma.$transaction(async (tx) => {
      const closed = await tx.shop.updateMany({
        where: { id: shopId, status: { not: ShopStatus.Closed } },
        data: {
          status: ShopStatus.Closed,
          closedAt: now,
          payoutHoldUntil,
          closureReason: reason,
          closedBy: auth.session.user.id,
        },
      });
      if (closed.count !== 1) return null;
      await tx.shopClosureEvent.create({
        data: {
          shopId,
          actorId: auth.session.user.id,
          reason,
          payoutHoldUntil,
          createdAt: now,
        },
      });
      return tx.shop.findUnique({ where: { id: shopId } });
    });
    if (!updatedShop) {
      return NextResponse.json({ success: false, error: "Shop was closed by another request." }, { status: 409 });
    }

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "shop.closed",
      entityType: "Shop",
      entityId: shopId,
      metadata: { reason, payoutHoldUntil: payoutHoldUntil.toISOString() },
    });

    return NextResponse.json({
      success: true,
      message: `Shop "${shop.name}" has been closed. Payout settlement is held until ${payoutHoldUntil.toISOString()}.`,
      shop: updatedShop,
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Admin Close Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Shop closure was applied, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    const message = error instanceof Error ? error.message : "Failed to close shop";
    console.error("[Admin Close Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
