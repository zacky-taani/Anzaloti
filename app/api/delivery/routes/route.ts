import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await getAuthorizedSession(UserRole.Courier);
    if ("response" in auth) return auth.response;

    const courier = await prisma.courier.findUnique({
      where: { userId: auth.session.user.id },
      select: { id: true, isApproved: true, kycStatus: true },
    });
    if (!courier || !courier.isApproved || courier.kycStatus !== "Approved") {
      return NextResponse.json({ success: false, error: "Approved courier access is required." }, { status: 403 });
    }

    const route = await prisma.deliveryRoute.findFirst({
      where: {
        courierId: courier.id,
        status: { in: ["Assigned", "Accepted", "InTransit"] },
      },
      orderBy: { createdAt: "asc" },
    });
    if (!route) return NextResponse.json({ success: true, activeRoute: null });

    const assignment = await prisma.courierAssignment.findFirst({
      where: { routeId: route.id, courierId: courier.id, declinedAt: null },
      select: { id: true },
    });
    if (!assignment) return NextResponse.json({ success: true, activeRoute: null });

    let orderIds: unknown;
    try {
      orderIds = JSON.parse(route.orderIds);
    } catch {
      return NextResponse.json({ success: false, error: "Route order data is invalid; contact platform support." }, { status: 409 });
    }
    if (!Array.isArray(orderIds) || orderIds.length !== 1 || typeof orderIds[0] !== "string") {
      return NextResponse.json({ success: false, error: "This route requires multi-order dispatch support and cannot be shown yet." }, { status: 409 });
    }

    const order = await prisma.order.findUnique({ where: { id: orderIds[0] } });
    if (!order || order.deliveryMethod !== "Anzaloti-Delivery") {
      return NextResponse.json({ success: false, error: "The assigned delivery order is unavailable." }, { status: 409 });
    }
    const [shop, branch, itemCount] = await Promise.all([
      prisma.shop.findUnique({ where: { id: order.shopId }, select: { name: true } }),
      prisma.branch.findUnique({ where: { id: order.branchId }, select: { name: true, address: true, phone: true } }),
      prisma.orderItem.count({ where: { orderId: order.id } }),
    ]);

    return NextResponse.json({
      success: true,
      activeRoute: {
        id: route.id,
        routeNumber: route.routeNumber,
        status: route.status,
        orderId: order.id,
        orderNumber: order.orderNumber,
        shopName: shop?.name || "Merchant",
        pickupAddress: branch?.address || branch?.name || "Pickup location unavailable",
        pickupPhone: branch?.phone || "",
        deliveryAddress: order.shippingAddress || "Delivery address unavailable",
        customerName: order.customerName || "Customer",
        customerPhone: order.contactPhone || "",
        estimatedFee: route.estimatedFee,
        itemsCount: itemCount,
      },
    });
  } catch (error: unknown) {
    console.error("[Courier Assigned Route Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load assigned route." }, { status: 500 });
  }
}
