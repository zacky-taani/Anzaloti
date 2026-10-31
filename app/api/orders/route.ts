import { NextResponse } from "next/server";
import { getAuthorizedSession } from "@/lib/api-auth";
import prisma from "@/lib/prisma";
import { UserRole } from "@/types";
import type { Prisma } from "@prisma/client";
import { getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { z } from "zod";
import { getVendorOrderScope } from "@/lib/vendor-order-scope";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await getAuthorizedSession(
      UserRole.SystemAdmin,
      UserRole.SystemStaff,
      UserRole.ShopOwner,
      UserRole.ShopStaff,
      UserRole.Customer,
    );
    if ("response" in auth) return auth.response;
    let user = auth.session.user;

    const { searchParams } = new URL(request.url);
    const queryShopId = searchParams.get("shopId");
    const status = searchParams.get("status");
    const branchId = searchParams.get("branchId");
    const statusFilter = z.enum([
      "PendingPayment", "Paid", "Processing", "ReadyForPickup", "ReadyForDelivery",
      "InTransit", "Delivered", "Completed", "Cancelled", "Expired",
    ]).safeParse(status);
    if (status && !statusFilter.success) {
      return NextResponse.json({ success: false, error: "Invalid order status filter." }, { status: 400 });
    }

    const where: Prisma.OrderWhereInput = {};

    if (status) {
      where.status = statusFilter.data;
    }

    if (user.role === UserRole.SystemStaff) {
      const platformAuth = await getPlatformStaffSession("support:view_orders");
      if ("response" in platformAuth) return platformAuth.response;
      user = platformAuth.session.user;
    }
    if (user.role === UserRole.SystemAdmin || user.role === UserRole.SystemStaff) {
      if (queryShopId) where.shopId = queryShopId;
    } else if (user.role === UserRole.ShopOwner || user.role === UserRole.ShopStaff) {
      const access = await getVendorAccess(user.id);
      if (!access ||
        (user.role === UserRole.ShopOwner && access.shopId !== user.shopId) ||
        (user.role === UserRole.ShopStaff && !hasVendorPermission(access, "orders:view"))) {
        return NextResponse.json({ success: false, error: "Order access denied." }, { status: 403 });
      }
      const scope = getVendorOrderScope(user.role, access, queryShopId, branchId);
      if ("error" in scope) {
        return NextResponse.json({ success: false, error: scope.error }, { status: scope.status });
      }
      Object.assign(where, scope.where);
    } else if (user.role === UserRole.Customer) {
      where.customerId = user.id;
    } else {
      return NextResponse.json({ success: false, error: "Access denied" }, { status: 403 });
    }

    if (user.role === UserRole.SystemStaff) {
      const orders = await prisma.order.findMany({
        where,
        select: {
          id: true,
          orderNumber: true,
          status: true,
          paymentStatus: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ success: true, orders, total: orders.length });
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      orders,
      total: orders.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch orders";
    console.error("[Get Orders Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
