import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  ManualPaymentSubmitSchema,
  PAYMENT_PROVIDERS,
  roundCurrency,
} from "@/lib/marketplace";

import { checkIpRateLimit } from "@/lib/auth-security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rateLimit = checkIpRateLimit(`pay_submit_${ip}`, 10, 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many payment submission attempts. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } }
      );
    }

    const session = await getServerSession(authOptions);
    const body = await request.json();
    const validation = ManualPaymentSubmitSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { orderId, method, senderPhone, referenceCode, amount, screenshotUrl } = validation.data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Dalabka lama helin / Order not found" },
        { status: 404 }
      );
    }

    if (session?.user) {
      if (session.user.role !== "Customer" || session.user.id !== order.customerId) {
        return NextResponse.json({ success: false, error: "You are not authorized to pay for this order." }, { status: 403 });
      }
    } else {
      const normalizePhone = (value: string) => value.replace(/\D/g, "");
      if (!order.contactPhone || normalizePhone(senderPhone) !== normalizePhone(order.contactPhone)) {
        return NextResponse.json({ success: false, error: "Order contact details could not be verified." }, { status: 403 });
      }
    }

    if (
      order.status !== "PendingPayment" ||
      order.paymentStatus !== "Pending" ||
      !order.expiresAt ||
      order.expiresAt <= new Date()
    ) {
      return NextResponse.json(
        { success: false, error: "This order is no longer accepting payment." },
        { status: 409 }
      );
    }

    if (roundCurrency(amount) !== roundCurrency(order.total)) {
      return NextResponse.json({ success: false, error: "Payment amount must match the order total." }, { status: 400 });
    }

    const paymentRequest = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: {
          id: order.id,
          status: "PendingPayment",
          paymentStatus: "Pending",
          expiresAt: { gt: new Date() },
        },
        data: { paymentStatus: "UnderReview" },
      });
      if (updated.count !== 1) return null;

      const request = await tx.manualPaymentRequest.create({
        data: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          method,
          merchantNumber: PAYMENT_PROVIDERS[method].merchantNumber,
          referenceCode,
          amount: order.total,
          senderPhone,
          screenshotUrl: screenshotUrl || null,
          status: "Pending",
        },
      });
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: "PendingPayment",
          changedBy: order.customerId,
          note: `Manual payment (${method}) submitted for review. Reference: ${referenceCode}`,
        },
      });
      return request;
    });
    if (!paymentRequest) {
      return NextResponse.json({ success: false, error: "This order has already received a payment submission." }, { status: 409 });
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Lacag-bixintaada si guul leh ayaa loo gudbiyay, waxaana dib u eegaya maamulka / Payment submitted and currently under review by admin.",
        paymentRequest,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to submit manual payment";
    console.error("[Manual Pay Submit Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
