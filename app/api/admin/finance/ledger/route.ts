import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await getPlatformStaffSession("finance:view_ledger");
    if ("response" in auth) return auth.response;

    const [payments, commissions, payouts, refunds] = await Promise.all([
      prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
      prisma.commission.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
      prisma.vendorPayout.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
      prisma.refundRecord.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    ]);

    const orderIds = [...new Set([
      ...payments.map((entry) => entry.orderId),
      ...commissions.map((entry) => entry.orderId),
      ...payouts.map((entry) => entry.orderId).filter((value): value is string => Boolean(value)),
      ...refunds.map((entry) => entry.orderId),
    ])];
    const shopIds = [...new Set([
      ...commissions.map((entry) => entry.shopId),
      ...payouts.map((entry) => entry.shopId),
    ])];
    const [orders, shops] = await Promise.all([
      orderIds.length
        ? prisma.order.findMany({ where: { id: { in: orderIds } }, select: { id: true, orderNumber: true } })
        : [],
      shopIds.length
        ? prisma.shop.findMany({ where: { id: { in: shopIds } }, select: { id: true, name: true } })
        : [],
    ]);
    const orderNumbers = new Map(orders.map((order) => [order.id, order.orderNumber]));
    const shopNames = new Map(shops.map((shop) => [shop.id, shop.name]));

    const ledger = [
      ...payments.map((entry) => ({
        id: `payment-${entry.id}`,
        type: "Payment",
        orderNumber: orderNumbers.get(entry.orderId) || entry.orderId,
        amount: entry.amount,
        status: entry.status,
        reference: entry.referenceCode || entry.receiptId || "",
        createdAt: entry.createdAt,
      })),
      ...commissions.map((entry) => ({
        id: `commission-${entry.id}`,
        type: "Commission",
        orderNumber: orderNumbers.get(entry.orderId) || entry.orderId,
        amount: entry.total,
        status: "Recorded",
        reference: shopNames.get(entry.shopId) || entry.shopId,
        createdAt: entry.createdAt,
      })),
      ...payouts.map((entry) => ({
        id: `payout-${entry.id}`,
        type: "Vendor payout",
        orderNumber: entry.orderId ? orderNumbers.get(entry.orderId) || entry.orderId : "Shop balance",
        amount: entry.netAmount,
        status: entry.status,
        reference: shopNames.get(entry.shopId) || entry.shopId,
        createdAt: entry.createdAt,
      })),
      ...refunds.map((entry) => ({
        id: `refund-${entry.id}`,
        type: "Refund",
        orderNumber: orderNumbers.get(entry.orderId) || entry.orderId,
        amount: entry.amount,
        status: entry.status,
        reference: entry.externalReference
          ? `${entry.reason} · External transfer: ${entry.externalReference}`
          : entry.reason,
        createdAt: entry.createdAt,
      })),
    ].sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime()).slice(0, 250);

    return NextResponse.json({ success: true, ledger });
  } catch (error: unknown) {
    console.error("[Admin Finance Ledger Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load finance ledger." }, { status: 500 });
  }
}
