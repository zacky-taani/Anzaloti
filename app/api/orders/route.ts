import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { UserRole } from "@/types";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user;

    if (!user?.id || !user.role) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const queryShopId = searchParams.get("shopId");
    const status = searchParams.get("status");

    const where: Prisma.OrderWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (user.role === UserRole.SystemAdmin || user.role === UserRole.SystemStaff) {
      if (queryShopId) where.shopId = queryShopId;
    } else if (user.role === UserRole.ShopOwner) {
      if (!user.shopId || (queryShopId && queryShopId !== user.shopId)) {
        return NextResponse.json({ success: false, error: "Shop access denied" }, { status: 403 });
      }
      where.shopId = user.shopId;
    } else if (user.role === UserRole.ShopStaff) {
      if (!user.shopId || (queryShopId && queryShopId !== user.shopId)) {
        return NextResponse.json({ success: false, error: "Shop access denied" }, { status: 403 });
      }
      where.shopId = user.shopId;
      where.branchId = { in: user.branchIds || [] };
    } else if (user.role === UserRole.Customer) {
      where.customerId = user.id;
    } else {
      return NextResponse.json({ success: false, error: "Access denied" }, { status: 403 });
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
