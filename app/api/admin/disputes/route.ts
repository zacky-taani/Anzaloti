import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

const RulingSchema = z.object({
  disputeId: z.string().regex(/^[a-f\d]{24}$/i),
  outcome: z.enum(["RefundFull", "RefundPartial", "FavorShop", "Replacement"]),
  refundAmount: z.number().positive().optional(),
  notes: z.string().trim().min(5).max(2000),
});

export async function GET(request: Request) {
  try {
    const auth = await getPlatformStaffSession("disputes:mediate");
    if ("response" in auth) return auth.response;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const allowedStatuses = ["Open", "ShopResponded", "Escalated", "Ruled", "Closed"];
    if (status && !allowedStatuses.includes(status)) {
      return NextResponse.json({ success: false, error: "Invalid dispute status filter." }, { status: 400 });
    }

    const disputes = await prisma.dispute.findMany({
      where: status ? { status } : {},
      include: {
        evidence: true,
        ruling: true,
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    const shopIds = [...new Set(disputes.map((dispute) => dispute.shopId))];
    const orderIds = [...new Set(disputes.map((dispute) => dispute.orderId))];
    const shops = shopIds.length
      ? await prisma.shop.findMany({ where: { id: { in: shopIds } }, select: { id: true, name: true } })
      : [];
    const orders = orderIds.length
      ? await prisma.order.findMany({
          where: { id: { in: orderIds } },
          select: {
            id: true,
            orderNumber: true,
            status: true,
            total: true,
            customerName: true,
            contactPhone: true,
            items: { select: { productName: true, quantity: true, unitPrice: true } },
          },
        })
      : [];
    const shopNames = new Map(shops.map((shop) => [shop.id, shop.name]));
    const orderById = new Map(orders.map((order) => [order.id, order]));

    return NextResponse.json({
      success: true,
      disputes: disputes.map((dispute) => ({
        ...dispute,
        shopName: shopNames.get(dispute.shopId) || "Shop",
        order: orderById.get(dispute.orderId) || null,
      })),
      total: disputes.length,
    });
  } catch (error: unknown) {
    console.error("[Get Disputes Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load disputes." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getPlatformStaffSession("disputes:rule", "refunds:authorize");
    if ("response" in auth) return auth.response;

    const parsed = RulingSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { disputeId, outcome, refundAmount, notes } = parsed.data;
    const dispute = await prisma.dispute.findUnique({ where: { id: disputeId }, include: { ruling: true } });
    if (!dispute) {
      return NextResponse.json({ success: false, error: "Dispute not found." }, { status: 404 });
    }
    if (dispute.ruling || !["Open", "ShopResponded", "Escalated"].includes(dispute.status)) {
      return NextResponse.json({ success: false, error: "This dispute is no longer eligible for a ruling." }, { status: 409 });
    }
    const order = await prisma.order.findUnique({
      where: { id: dispute.orderId },
      select: { total: true },
    });
    if (!order) return NextResponse.json({ success: false, error: "Order linked to dispute was not found." }, { status: 409 });

    let approvedRefundAmount: number | null = null;
    if (outcome === "RefundFull") approvedRefundAmount = order.total;
    if (outcome === "RefundPartial") {
      if (!refundAmount || refundAmount > order.total) {
        return NextResponse.json({ success: false, error: "Partial refund must be greater than zero and no more than the order total." }, { status: 400 });
      }
      approvedRefundAmount = refundAmount;
    }

    const ruling = await prisma.$transaction(async (tx) => {
      const updated = await tx.dispute.updateMany({
        where: {
          id: dispute.id,
          status: { in: ["Open", "ShopResponded", "Escalated"] },
        },
        data: { status: "Ruled" },
      });
      if (updated.count !== 1) return null;

      const created = await tx.disputeRuling.create({
        data: {
          disputeId: dispute.id,
          ruledBy: auth.session.user.id,
          outcome,
          refundAmount: approvedRefundAmount,
          notes,
        },
      });
      if (approvedRefundAmount !== null) {
        await tx.refundRecord.create({
          data: {
            orderId: dispute.orderId,
            amount: approvedRefundAmount,
            reason: `Dispute ruling ${outcome}: ${notes}`,
            status: "Pending",
            processedBy: auth.session.user.id,
          },
        });
      } else if (outcome === "FavorShop") {
        await tx.vendorPayout.updateMany({
          where: { orderId: dispute.orderId, status: "Disputed" },
          data: { status: "Released", releaseDate: new Date() },
        });
      }
      return created;
    });

    if (!ruling) {
      return NextResponse.json({ success: false, error: "Another admin already ruled on this dispute." }, { status: 409 });
    }
    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "dispute.ruled",
      entityType: "Dispute",
      entityId: dispute.id,
      metadata: {
        outcome,
        refundAmount: approvedRefundAmount,
        orderId: dispute.orderId,
        rulingId: ruling.id,
      },
    });
    return NextResponse.json({ success: true, message: "Dispute ruling recorded.", ruling });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Dispute Ruling Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "The dispute ruling was applied, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    console.error("[Dispute Ruling Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to record dispute ruling." }, { status: 500 });
  }
}
