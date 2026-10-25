import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { PLAN_BRANCH_LIMITS } from "@/lib/branches";
import { roundCurrency } from "@/lib/marketplace";
import { UserRole } from "@/types";
import { z } from "zod";

export const dynamic = "force-dynamic";

const DashboardQuerySchema = z.object({
  status: z.enum([
    "PendingPayment", "Paid", "Processing", "ReadyForPickup", "ReadyForDelivery",
    "InTransit", "Delivered", "Completed", "Cancelled", "Expired",
  ]).optional(),
  branchId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  page: z.coerce.number().int().min(1).default(1),
});

export async function GET(request: Request) {
  try {
    const query = DashboardQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!query.success) {
      return NextResponse.json({ success: false, error: "Invalid dashboard filter." }, { status: 400 });
    }
    const fromDate = query.data.from ? new Date(`${query.data.from}T00:00:00.000Z`) : undefined;
    const toDate = query.data.to ? new Date(`${query.data.to}T00:00:00.000Z`) : undefined;
    const invalidFromDate = Boolean(query.data.from && (
      !fromDate || Number.isNaN(fromDate.getTime()) || fromDate.toISOString().slice(0, 10) !== query.data.from
    ));
    const invalidToDate = Boolean(query.data.to && (
      !toDate || Number.isNaN(toDate.getTime()) || toDate.toISOString().slice(0, 10) !== query.data.to
    ));
    if (invalidFromDate || invalidToDate ||
      (fromDate && toDate && fromDate > toDate)) {
      return NextResponse.json({ success: false, error: "Choose a valid date range." }, { status: 400 });
    }
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId || ![UserRole.ShopOwner, UserRole.ShopStaff].includes(session.user.role)) {
      return NextResponse.json({ success: false, error: "Vendor access required." }, { status: 403 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, shopId: true },
    });
    if (!user) return NextResponse.json({ success: false, error: "User account not found." }, { status: 404 });

    const staffProfile = user.role === UserRole.ShopStaff
      ? await prisma.shopStaff.findFirst({
          where: { userId: user.id, isActive: true },
          select: { shopId: true, branchIds: true, customRole: { select: { permissions: true } } },
        })
      : null;
    const shopId = user.role === UserRole.ShopOwner ? user.shopId : staffProfile?.shopId;
    if (!shopId || (user.role === UserRole.ShopStaff && !staffProfile)) {
      return NextResponse.json({ success: false, error: "Active vendor shop assignment required." }, { status: 403 });
    }

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      select: { id: true, name: true, plan: true, status: true },
    });
    if (!shop) return NextResponse.json({ success: false, error: "Shop not found." }, { status: 404 });

    const branches = await prisma.branch.findMany({
      where: {
        shopId,
        ...(staffProfile ? { id: { in: staffProfile.branchIds } } : {}),
      },
      select: { id: true, name: true },
    });
    const branchIds = branches.map((branch) => branch.id);
    const permissions = new Set(staffProfile?.customRole?.permissions ?? []);
    const canViewOrders = user.role === UserRole.ShopOwner || permissions.has("orders:view");
    const canViewInventory = user.role === UserRole.ShopOwner || permissions.has("inventory:view");
    const orderStatuses = [
      "PendingPayment", "Paid", "Processing", "ReadyForPickup", "ReadyForDelivery",
      "InTransit", "Delivered", "Completed", "Cancelled", "Expired",
    ] as const;
    const scopedOrdersWhere = {
      shopId,
      ...(staffProfile ? { branchId: { in: branchIds } } : {}),
    };
    const filteredOrdersWhere = {
      ...scopedOrdersWhere,
      ...(query.data.status ? { status: query.data.status } : {}),
      ...((query.data.branchId || fromDate || toDate) ? {
        AND: [
          ...(query.data.branchId ? [{ branchId: query.data.branchId }] : []),
          ...(fromDate || toDate ? [{
            createdAt: {
              ...(fromDate ? { gte: fromDate } : {}),
              ...(toDate ? { lt: new Date(toDate.getTime() + 24 * 60 * 60 * 1000) } : {}),
            },
          }] : []),
        ],
      } : {}),
    };
    const now = new Date();
    const dayStart = new Date(now);
    dayStart.setHours(0, 0, 0, 0);
    const weekStart = new Date(dayStart);
    weekStart.setDate(weekStart.getDate() - 6);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const statusCountsPromise = canViewOrders
      ? Promise.all(orderStatuses.map(async (status) => [
          status,
          await prisma.order.count({ where: { ...scopedOrdersWhere, status } }),
        ] as const)).then((entries) => Object.fromEntries(entries))
      : Promise.resolve(Object.fromEntries(orderStatuses.map((status) => [status, 0])));
    const [orders, allBranchesCount, stockLevels, releasedPayouts, heldPayouts, salesToday, salesWeek, salesMonth, statusCounts, totalOrders] = await Promise.all([
      canViewOrders ? prisma.order.findMany({
        where: filteredOrdersWhere,
        orderBy: { createdAt: "desc" },
        skip: (query.data.page - 1) * 50,
        take: 50,
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          branchId: true,
          total: true,
          vendorNet: true,
          status: true,
          cancellationRequestedAt: true,
          cancellationRequestReason: true,
          deliveryMethod: true,
          createdAt: true,
          items: { select: { productName: true, quantity: true } },
          statusHistory: {
            orderBy: { createdAt: "asc" },
            select: { status: true, changedBy: true, note: true, createdAt: true },
          },
        },
      }) : Promise.resolve([]),
      prisma.branch.count({ where: { shopId } }),
      canViewInventory ? prisma.stockLevel.findMany({
        where: { branchId: { in: branchIds } },
        select: { quantity: true, lowStockThreshold: true },
      }) : Promise.resolve([]),
      user.role === UserRole.ShopOwner
        ? prisma.vendorPayout.findMany({ where: { shopId, status: "Released", payoutBatchId: null }, select: { netAmount: true } })
        : Promise.resolve([]),
      user.role === UserRole.ShopOwner
        ? prisma.vendorPayout.findMany({ where: { shopId, status: "Held" }, select: { netAmount: true } })
        : Promise.resolve([]),
      user.role === UserRole.ShopOwner
        ? prisma.order.aggregate({ where: { ...scopedOrdersWhere, paymentStatus: "Confirmed", status: { notIn: ["Cancelled", "Expired"] }, createdAt: { gte: dayStart } }, _sum: { vendorNet: true } })
        : Promise.resolve({ _sum: { vendorNet: 0 } }),
      user.role === UserRole.ShopOwner
        ? prisma.order.aggregate({ where: { ...scopedOrdersWhere, paymentStatus: "Confirmed", status: { notIn: ["Cancelled", "Expired"] }, createdAt: { gte: weekStart } }, _sum: { vendorNet: true } })
        : Promise.resolve({ _sum: { vendorNet: 0 } }),
      user.role === UserRole.ShopOwner
        ? prisma.order.aggregate({ where: { ...scopedOrdersWhere, paymentStatus: "Confirmed", status: { notIn: ["Cancelled", "Expired"] }, createdAt: { gte: monthStart } }, _sum: { vendorNet: true } })
        : Promise.resolve({ _sum: { vendorNet: 0 } }),
      statusCountsPromise,
      canViewOrders ? prisma.order.count({ where: filteredOrdersWhere }) : Promise.resolve(0),
    ]);
    const branchName = new Map(branches.map((branch) => [branch.id, branch.name]));

    return NextResponse.json({
      success: true,
      shop: {
        ...shop,
        branchesCount: user.role === UserRole.ShopOwner ? allBranchesCount : branches.length,
        visibleBranchesCount: branches.length,
        maxBranches: PLAN_BRANCH_LIMITS[shop.plan] ?? 1,
        availablePayout: roundCurrency(releasedPayouts.reduce((total, payout) => total + payout.netAmount, 0)),
        heldPayout: roundCurrency(heldPayouts.reduce((total, payout) => total + payout.netAmount, 0)),
        lowStockCount: canViewInventory ? stockLevels.filter((level) => level.quantity <= level.lowStockThreshold).length : 0,
        salesToday: roundCurrency(salesToday._sum.vendorNet || 0),
        salesWeek: roundCurrency(salesWeek._sum.vendorNet || 0),
        salesMonth: roundCurrency(salesMonth._sum.vendorNet || 0),
        statusCounts,
      },
      canViewFinance: user.role === UserRole.ShopOwner,
      canViewOrders,
      canProcessOrders: user.role === UserRole.ShopOwner || permissions.has("orders:process"),
      canReviewCancellations: user.role === UserRole.ShopOwner || permissions.has("orders:cancel"),
      canViewInventory,
      branches,
      totalOrders,
      page: query.data.page,
      pageCount: Math.max(1, Math.ceil(totalOrders / 50)),
      orders: orders.map((order) => ({
        ...order,
        branchName: branchName.get(order.branchId) || "Branch",
        itemsLabel: order.items.map((item) => `${item.quantity}x ${item.productName || "Item"}`).join(", "),
      })),
    });
  } catch (error: unknown) {
    console.error("[Vendor Dashboard Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load vendor dashboard." }, { status: 500 });
  }
}
