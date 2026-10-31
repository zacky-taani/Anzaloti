import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DoorstepHandoverSchema, verifyDoorstepOtp, calculateCourierEarning } from "@/lib/delivery";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";
import { checkIpRateLimit } from "@/lib/auth-security";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.Courier);
    if ("response" in auth) return auth.response;
    const userId = auth.session.user.id;

    const body = await request.json();
    const validation = DoorstepHandoverSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { routeId, orderId, deliveryOtp, gpsLat, gpsLng, photoUrl, recipientName } = validation.data;

    const courier = await prisma.courier.findUnique({
      where: { userId },
    });
    if (!courier || !courier.isApproved || courier.kycStatus !== "Approved") {
      return NextResponse.json({ success: false, error: "An approved courier account is required." }, { status: 403 });
    }

    const [route, order, activeAssignment] = await Promise.all([
      prisma.deliveryRoute.findUnique({ where: { id: routeId } }),
      prisma.order.findUnique({ where: { id: orderId } }),
      prisma.courierAssignment.findFirst({
        where: { routeId, courierId: courier.id, declinedAt: null },
      }),
    ]);
    if (!route || !order) {
      return NextResponse.json({ success: false, error: "Route or order not found." }, { status: 404 });
    }
    let routeOrderIds: unknown;
    try {
      routeOrderIds = JSON.parse(route.orderIds);
    } catch {
      return NextResponse.json({ success: false, error: "Route order data is invalid; contact platform support." }, { status: 409 });
    }
    if (
      route.courierId !== courier.id ||
      !activeAssignment ||
      !Array.isArray(routeOrderIds) ||
      routeOrderIds.length !== 1 ||
      !routeOrderIds.includes(order.id) ||
      !["Assigned", "Accepted", "InTransit"].includes(route.status)
    ) {
      return NextResponse.json({ success: false, error: "This order is not assigned to your active route." }, { status: 403 });
    }
    if (
      order.deliveryMethod !== "Anzaloti-Delivery" ||
      !["ReadyForDelivery", "InTransit"].includes(order.status)
    ) {
      return NextResponse.json({ success: false, error: "This order is not ready for courier handover." }, { status: 409 });
    }
    // Brute-force protection on 4-digit handover OTP (max 5 attempts per 15 minutes per order)
    const rateKey = `handover_otp_${order.id}_${courier.id}`;
    const rateCheck = checkIpRateLimit(rateKey, 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many incorrect OTP attempts for this order. Please wait before retrying.",
        },
        { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } }
      );
    }

    if (!verifyDoorstepOtp(order.deliveryOtp || "", deliveryOtp)) {
      return NextResponse.json({
        success: false,
        error: "Invalid delivery OTP. Ask the customer for their 4-digit code.",
      }, { status: 400 });
    }

    const now = new Date();
    const earningCalc = calculateCourierEarning(3.5, 0, 0);
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const changedOrder = await tx.order.updateMany({
        where: {
          id: order.id,
          status: order.status,
          deliveryOtp: order.deliveryOtp,
          deliveryMethod: "Anzaloti-Delivery",
        },
        data: { status: "Delivered", deliveredAt: now },
      });
      if (changedOrder.count !== 1) return null;

      const changedRoute = await tx.deliveryRoute.updateMany({
        where: {
          id: route.id,
          courierId: courier.id,
          status: { in: ["Assigned", "Accepted", "InTransit"] },
        },
        data: { status: "Delivered" },
      });
      if (changedRoute.count !== 1) throw new Error("Route assignment changed during handover.");

      await tx.proofOfDelivery.create({
        data: {
          routeId,
          deliveryOtp,
          otpEnteredAt: now,
          photoUrl: photoUrl || null,
          recipientName: recipientName || order.customerName || null,
          recipientPhone: order.contactPhone || null,
          gpsLat: gpsLat ?? null,
          gpsLng: gpsLng ?? null,
          status: "Verified",
        },
      });
      await tx.courierEarning.create({
        data: {
          courierId: courier.id,
          routeId,
          orderId: order.id,
          baseFee: earningCalc.baseFee,
          distanceFee: earningCalc.distanceFee,
          multiBranchBonus: earningCalc.multiBranchBonus,
          surgeFee: earningCalc.surgeFee,
          total: earningCalc.total,
          settledAt: null,
        },
      });
      await tx.courier.update({
        where: { id: courier.id },
        data: { walletBalance: { increment: earningCalc.total }, totalDeliveries: { increment: 1 }, status: "Online" },
      });
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: "Delivered",
          changedBy: userId,
          note: "Doorstep delivery verified via OTP.",
        },
      });
      return tx.order.findUnique({ where: { id: order.id } });
    });
    if (!updatedOrder) return NextResponse.json({ success: false, error: "Order was already completed or changed. Refresh the route." }, { status: 409 });

    return NextResponse.json({
      success: true,
      message: "Alaabta si guul leh ayaa loo gaadhsiiyay macaamiilka! / Delivery verified and completed!",
      order: updatedOrder,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to verify handover";
    console.error("[Doorstep Handover Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
