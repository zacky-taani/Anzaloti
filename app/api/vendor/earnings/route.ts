import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { roundCurrency } from "@/lib/marketplace";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;

    const shop = await prisma.shop.findFirst({
      where: { ownerId: auth.session.user.id },
      select: { id: true },
    });
    if (!shop) return NextResponse.json({ success: false, error: "Shop not found." }, { status: 404 });

    const [payouts, commissions] = await Promise.all([
      prisma.vendorPayout.findMany({
        where: { shopId: shop.id },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      prisma.commission.findMany({
        where: { shopId: shop.id },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
    ]);
    const orderIds = [...new Set([
      ...payouts.flatMap((payout) => payout.orderId ? [payout.orderId] : []),
      ...commissions.map((commission) => commission.orderId),
    ])];
    const [orders, batches] = await Promise.all([
      orderIds.length
        ? prisma.order.findMany({
            where: { id: { in: orderIds }, shopId: shop.id },
            select: { id: true, orderNumber: true, status: true, createdAt: true, subtotal: true, deliveryFee: true },
          })
        : Promise.resolve([]),
      prisma.payoutBatch.findMany({
        where: { id: { in: payouts.flatMap((payout) => payout.payoutBatchId ? [payout.payoutBatchId] : []) } },
        select: { id: true, batchNumber: true, status: true, paymentMethod: true, createdAt: true },
      }),
    ]);
    const orderById = new Map(orders.map((order) => [order.id, order]));
    const batchById = new Map(batches.map((batch) => [batch.id, batch]));

    return NextResponse.json({
      success: true,
      balance: {
        available: roundCurrency(payouts.filter((payout) => payout.status === "Released" && !payout.payoutBatchId).reduce((sum, payout) => sum + payout.netAmount, 0)),
        held: roundCurrency(payouts.filter((payout) => payout.status === "Held").reduce((sum, payout) => sum + payout.netAmount, 0)),
        pendingSettlement: roundCurrency(payouts.filter((payout) => payout.status === "Released" && payout.payoutBatchId).reduce((sum, payout) => sum + payout.netAmount, 0)),
        paid: roundCurrency(payouts.filter((payout) => payout.status === "Paid").reduce((sum, payout) => sum + payout.netAmount, 0)),
      },
      payouts: payouts.map((payout) => ({
        id: payout.id,
        orderNumber: payout.orderId ? orderById.get(payout.orderId)?.orderNumber || "Order" : "Adjustment",
        orderStatus: payout.orderId ? orderById.get(payout.orderId)?.status || "Unavailable" : null,
        netAmount: payout.netAmount,
        status: payout.status,
        releaseDate: payout.releaseDate,
        createdAt: payout.createdAt,
        batch: payout.payoutBatchId ? batchById.get(payout.payoutBatchId) || null : null,
      })),
      commissions: commissions.map((commission) => ({
        id: commission.id,
        orderNumber: orderById.get(commission.orderId)?.orderNumber || "Order",
        productCommission: commission.productCommission,
        deliveryCommission: commission.deliveryCommission,
        total: commission.total,
        createdAt: commission.createdAt,
      })),
    });
  } catch (error: unknown) {
    console.error("[Vendor Earnings Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load earnings and payout history." }, { status: 500 });
  }
}
