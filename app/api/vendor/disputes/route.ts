import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthorizedSession } from "@/lib/api-auth";
import prisma from "@/lib/prisma";
import { canAccessVendorBranch, getVendorAccess } from "@/lib/vendor-access";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

const DisputeResponseSchema = z.object({
  disputeId: z.string().regex(/^[a-f\d]{24}$/i),
  response: z.string().trim().min(5).max(2000),
}).strict();

export async function GET() {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner, UserRole.ShopStaff);
    if ("response" in auth) return auth.response;
    const access = await getVendorAccess(auth.session.user.id);
    if (!access || (!access.isOwner && !access.permissions.includes("orders:view"))) {
      return NextResponse.json({ success: false, error: "Order viewing permission required." }, { status: 403 });
    }

    const disputes = await prisma.dispute.findMany({
      where: { shopId: access.shopId, status: { in: ["Open", "ShopResponded", "Escalated"] } },
      orderBy: { createdAt: "asc" },
      take: 200,
      include: { evidence: true },
    });
    const orders = disputes.length
      ? await prisma.order.findMany({
          where: {
            id: { in: disputes.map((dispute) => dispute.orderId) },
            shopId: access.shopId,
            ...(access.isOwner ? {} : { branchId: { in: access.branchIds } }),
          },
          select: { id: true, orderNumber: true, branchId: true, status: true, total: true, createdAt: true },
        })
      : [];
    const orderById = new Map(orders.map((order) => [order.id, order]));
    const visibleDisputes = disputes.filter((dispute) => {
      const order = orderById.get(dispute.orderId);
      return order && canAccessVendorBranch(access, order.branchId);
    }).map((dispute) => ({
      ...dispute,
      order: orderById.get(dispute.orderId) || null,
    }));
    return NextResponse.json({ success: true, disputes: visibleDisputes });
  } catch (error: unknown) {
    console.error("[Vendor Disputes GET Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load return and dispute requests." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const access = await getVendorAccess(auth.session.user.id);
    if (!access?.isOwner) {
      return NextResponse.json({ success: false, error: "Shop owner access required." }, { status: 403 });
    }

    const parsed = DisputeResponseSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }
    const dispute = await prisma.dispute.findFirst({
      where: { id: parsed.data.disputeId, shopId: access.shopId },
    });
    if (!dispute) return NextResponse.json({ success: false, error: "Dispute not found." }, { status: 404 });
    if (dispute.status !== "Open") {
      return NextResponse.json({ success: false, error: "This request has already been responded to or escalated." }, { status: 409 });
    }

    const updated = await prisma.dispute.updateMany({
      where: { id: dispute.id, shopId: access.shopId, status: "Open" },
      data: { shopResponse: parsed.data.response, status: "ShopResponded" },
    });
    if (updated.count !== 1) {
      return NextResponse.json({ success: false, error: "Another response was recorded. Refresh the dispute list." }, { status: 409 });
    }
    return NextResponse.json({ success: true, message: "Response submitted for platform review." });
  } catch (error: unknown) {
    console.error("[Vendor Disputes PATCH Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to submit dispute response." }, { status: 500 });
  }
}
