import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";
import { canAccessVendorBranch, getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(
      UserRole.Customer,
      UserRole.ShopOwner,
      UserRole.ShopStaff,
      UserRole.SystemAdmin
    );
    if ("response" in auth) return auth.response;

    const orderId = (await params).id;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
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

    const user = auth.session.user;
    const vendorAccess = user.role === UserRole.ShopOwner || user.role === UserRole.ShopStaff
      ? await getVendorAccess(user.id)
      : null;
    const canView =
      user.role === UserRole.SystemAdmin ||
      (user.role === UserRole.Customer && order.customerId === user.id) ||
      Boolean(
        vendorAccess &&
        vendorAccess.shopId === order.shopId &&
        canAccessVendorBranch(vendorAccess, order.branchId) &&
        hasVendorPermission(vendorAccess, "orders:view")
      );
    if (!canView) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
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

    return NextResponse.json({
      success: true,
      order: {
        ...order,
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
