import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { UserRole } from "@/types";
import { canAccessVendorBranch, getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { checkIpRateLimit } from "@/lib/auth-security";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. IP Rate Limiting (Prevents order number / ID enumeration attacks)
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rateLimit = checkIpRateLimit(`order_track_${ip}`, 20, 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many tracking requests. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } }
      );
    }

    const orderId = (await params).id;
    const isHexId = /^[a-f\d]{24}$/i.test(orderId);

    const order = await prisma.order.findFirst({
      where: isHexId ? { OR: [{ id: orderId }, { orderNumber: orderId }] } : { orderNumber: orderId },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Dalabka lama helin / Order not found" },
        { status: 404 }
      );
    }

    const session = await getServerSession(authOptions);
    let isCustomerVerified = false;
    let isPlatformStaff = false;

    if (session?.user) {
      const user = session.user;
      isPlatformStaff = user.role === UserRole.SystemAdmin || user.role === UserRole.SystemStaff;
      isCustomerVerified = user.role === UserRole.Customer && order.customerId === user.id;

      const vendorAccess =
        user.role === UserRole.ShopOwner || user.role === UserRole.ShopStaff
          ? await getVendorAccess(user.id)
          : null;

      const canView =
        isPlatformStaff ||
        isCustomerVerified ||
        Boolean(
          vendorAccess &&
            vendorAccess.shopId === order.shopId &&
            canAccessVendorBranch(vendorAccess, order.branchId) &&
            hasVendorPermission(vendorAccess, "orders:view")
        );

      if (!canView) {
        return NextResponse.json({ success: false, error: "Order access denied" }, { status: 403 });
      }
    } else {
      // Unauthenticated Guest: Verify identity using phone query parameter
      const { searchParams } = new URL(request.url);
      const verifyPhone = searchParams.get("phone") || request.headers.get("x-customer-phone");
      if (verifyPhone) {
        // Rate limit phone guessing per order + IP (max 5 attempts per 15 minutes)
        const phoneGuessKey = `guest_phone_${order.id}_${ip}`;
        const phoneRate = checkIpRateLimit(phoneGuessKey, 5, 15 * 60 * 1000);
        if (!phoneRate.allowed) {
          return NextResponse.json(
            { success: false, error: "Too many phone verification attempts. Please try again later." },
            { status: 429, headers: { "Retry-After": String(phoneRate.retryAfterSeconds) } }
          );
        }

        const normalize = (val: string) => val.replace(/\D/g, "");
        if (order.contactPhone && normalize(verifyPhone) === normalize(order.contactPhone)) {
          isCustomerVerified = true;
        }
      }
    }

    // Get shop details
    const shop = await prisma.shop.findUnique({
      where: { id: order.shopId },
      select: { id: true, name: true, slug: true, phone: true, email: true },
    });

    // Get branch details
    const branch = await prisma.branch.findUnique({
      where: { id: order.branchId },
      select: { id: true, name: true, address: true, phone: true, branchCode: true },
    });

    // Get latest manual payment request if any
    const paymentRequest = await prisma.manualPaymentRequest.findFirst({
      where: { orderId: order.id },
      orderBy: { submittedAt: "desc" },
    });

    // Get dispute if any
    const dispute = await prisma.dispute.findFirst({
      where: { orderId: order.id },
      include: { evidence: true, ruling: true },
    });

    // SECURITY-FIRST: DELIVERY OTP EXPOSURE RULES
    // 1. Delivery OTP is confidential to the customer receiving the delivery.
    // 2. Courier staff and vendor staff do NOT see delivery OTP (the courier enters it from customer).
    // 3. Unauthenticated guest tracking receives deliveryOtp ONLY IF phone number is verified.
    const canSeeDeliveryOtp = isCustomerVerified || isPlatformStaff;
    const safeDeliveryOtp = canSeeDeliveryOtp ? order.deliveryOtp : null;

    // Mask sensitive contact details for unverified public queries
    const sanitizedContactPhone = canSeeDeliveryOtp
      ? order.contactPhone
      : order.contactPhone
        ? order.contactPhone.slice(0, 6) + "****" + order.contactPhone.slice(-2)
        : null;

    const sanitizedAddress = canSeeDeliveryOtp
      ? order.shippingAddress
      : order.shippingAddress
        ? order.shippingAddress.split(",")[0] + ", Mogadishu (Protected)"
        : null;

    return NextResponse.json({
      success: true,
      requiresPhoneVerification: !canSeeDeliveryOtp,
      order: {
        ...order,
        deliveryOtp: safeDeliveryOtp,
        contactPhone: sanitizedContactPhone,
        shippingAddress: sanitizedAddress,
        shop,
        branch,
        paymentRequest,
        dispute,
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch order details";
    console.error("[Get Order Detail Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
