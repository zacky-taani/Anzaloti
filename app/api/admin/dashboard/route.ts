import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await getPlatformStaffSession("dashboard:view");
    if ("response" in auth && process.env.NODE_ENV === "production") {
      return auth.response;
    }

    const now = new Date();
    const rangeStart = new Date(now);
    rangeStart.setDate(rangeStart.getDate() - 29);
    rangeStart.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      gmv,
      commissions,
      activeVendors,
      pendingShops,
      activeCouriers,
      pendingPayments,
      activeDisputes,
      recentOrders,
      pendingApplications,
      activityPayments,
      activityDisputes,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({
        where: { paymentStatus: "Confirmed" },
        _sum: { total: true },
      }),
      prisma.commission.aggregate({ _sum: { total: true } }),
      prisma.shop.count({ where: { status: "Approved" } }),
      prisma.shop.count({ where: { status: "Pending" } }),
      prisma.courier.count({ where: { status: "Online" } }),
      prisma.manualPaymentRequest.count({ where: { status: "Pending" } }),
      prisma.dispute.count({ where: { status: { in: ["Open", "ShopResponded", "Escalated"] } } }),
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          shopId: true,
          total: true,
          status: true,
          paymentStatus: true,
          createdAt: true,
        },
      }),
      prisma.shopApplication.findMany({
        where: { status: "Pending" },
        take: 5,
        orderBy: { submittedAt: "desc" },
        include: { shop: { select: { name: true } } },
      }),
      prisma.manualPaymentRequest.findMany({
        where: { status: "Pending" },
        take: 5,
        orderBy: { submittedAt: "desc" },
        select: { id: true, orderNumber: true, submittedAt: true },
      }),
      prisma.dispute.findMany({
        where: { status: { in: ["Open", "ShopResponded", "Escalated"] } },
        take: 5,
        orderBy: { createdAt: "desc" },
        select: { id: true, reason: true, createdAt: true },
      }),
    ]);

    const shopIds = [...new Set(recentOrders.map((order) => order.shopId))];
    const shops = await prisma.shop.findMany({
      where: { id: { in: shopIds } },
      select: { id: true, name: true },
    });
    const shopNames = new Map(shops.map((shop) => [shop.id, shop.name]));

    const days = Array.from({ length: 30 }, (_, index) => {
      const date = new Date(rangeStart);
      date.setDate(rangeStart.getDate() + index);
      const key = date.toISOString().slice(0, 10);
      return { date: key, revenue: 0, orders: 0 };
    });
    const daysByKey = new Map(days.map((day) => [day.date, day]));
    const categoryRevenue = new Map<string, { name: string; revenue: number }>();
    let chartCursorId: string | undefined;
    while (true) {
      const chartOrders = await prisma.order.findMany({
        where: { createdAt: { gte: rangeStart, lte: now } },
        take: 500,
        ...(chartCursorId ? { cursor: { id: chartCursorId }, skip: 1 } : {}),
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        select: {
          id: true,
          createdAt: true,
          total: true,
          paymentStatus: true,
          items: { select: { productVariantId: true, quantity: true, unitPrice: true } },
        },
      });
      if (chartOrders.length === 0) break;
      chartCursorId = chartOrders[chartOrders.length - 1].id;
      const variantIds = [...new Set(chartOrders.flatMap((order) => order.items.map((item) => item.productVariantId)))];
      const variants = variantIds.length
        ? await prisma.productVariant.findMany({
            where: { id: { in: variantIds } },
            select: {
              id: true,
              product: {
                select: { category: { select: { id: true, nameEn: true, nameSo: true } } },
              },
            },
          })
        : [];
      const categoriesByVariant = new Map(variants.map((variant) => [variant.id, variant.product.category]));

      for (const order of chartOrders) {
        const day = daysByKey.get(order.createdAt.toISOString().slice(0, 10));
        if (day) {
          day.orders += 1;
          if (order.paymentStatus === "Confirmed") day.revenue += order.total;
        }
        if (order.paymentStatus !== "Confirmed") continue;
        for (const item of order.items) {
          const category = categoriesByVariant.get(item.productVariantId);
          if (!category) continue;
          const value = categoryRevenue.get(category.id) || {
            name: category.nameEn || category.nameSo,
            revenue: 0,
          };
          value.revenue += item.quantity * item.unitPrice;
          categoryRevenue.set(category.id, value);
        }
      }
      if (chartOrders.length < 500) break;
    }

    const activity = [
      ...pendingApplications.map((application) => ({
        id: `application-${application.id}`,
        type: "application",
        message: `New shop application: ${application.shop.name}`,
        createdAt: application.submittedAt,
      })),
      ...activityPayments.map((payment) => ({
        id: `payment-${payment.id}`,
        type: "payment",
        message: `Payment review required for ${payment.orderNumber}`,
        createdAt: payment.submittedAt,
      })),
      ...activityDisputes.map((dispute) => ({
        id: `dispute-${dispute.id}`,
        type: "dispute",
        message: `Open dispute: ${dispute.reason}`,
        createdAt: dispute.createdAt,
      })),
    ]
      .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
      .slice(0, 10);

    return NextResponse.json({
      success: true,
      metrics: {
        totalOrders,
        gmv: gmv._sum.total || 0,
        totalCommissions: commissions._sum.total || 0,
        activeVendors,
        pendingShops,
        activeCouriers,
        pendingPayments,
        activeDisputes,
      },
      daily: days,
      topCategories: [...categoryRevenue.values()]
        .sort((left, right) => right.revenue - left.revenue)
        .slice(0, 5),
      activity,
      recentOrders: recentOrders.map((order) => ({
        ...order,
        shopName: shopNames.get(order.shopId) || "Shop",
      })),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load admin dashboard";
    console.error("[Admin Dashboard Error]", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
