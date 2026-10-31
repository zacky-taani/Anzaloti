import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { isValidOrderTransition, OrderStatus } from "@/lib/marketplace";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";
import { z } from "zod";

export const dynamic = "force-dynamic";

const StatusUpdateSchema = z.object({
  status: z.enum([
    "PendingPayment", "Paid", "Processing", "ReadyForPickup", "ReadyForDelivery",
    "InTransit", "Delivered", "Completed", "Cancelled", "Expired",
  ]),
  note: z.string().trim().max(1000).optional(),
}).strict();

class OrderTransitionConflictError extends Error {}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(
      UserRole.SystemAdmin,
      UserRole.ShopOwner,
      UserRole.ShopStaff
    );
    if ("response" in auth) return auth.response;
    const userId = auth.session.user.id;

    const orderId = (await params).id;
    const parsed = StatusUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }
    const { status, note } = parsed.data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Dalabka lama helin / Order not found" },
        { status: 404 }
      );
    }

    const actor = auth.session.user;
    if (actor.role === UserRole.ShopOwner) {
      const ownedShop = await prisma.shop.findFirst({
        where: { id: order.shopId, ownerId: actor.id },
        select: { id: true },
      });
      if (!ownedShop) {
        return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      }
    } else if (actor.role === UserRole.ShopStaff) {
      const staffAssignment = await prisma.shopStaff.findFirst({
        where: { userId: actor.id, shopId: order.shopId, isActive: true },
        select: { branchIds: true, customRole: { select: { permissions: true } } },
      });
      if (!staffAssignment?.branchIds.includes(order.branchId)) {
        return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      }
      if (!staffAssignment.customRole?.permissions.includes("orders:process")) {
        return NextResponse.json({ success: false, error: "Order processing permission required." }, { status: 403 });
      }
    }

    if (
      actor.role !== UserRole.SystemAdmin &&
      !["Processing", "ReadyForPickup", "ReadyForDelivery"].includes(status)
    ) {
      return NextResponse.json(
        { success: false, error: "Shop users may only update preparation statuses." },
        { status: 403 }
      );
    }

    // Role check: vendor can advance processing/ready, courier or admin can advance inTransit/delivered
    const currentStatus = order.status as OrderStatus;
    if (!isValidOrderTransition(currentStatus, status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Isbeddelka xaalada ${currentStatus} -> ${status} lama ogola / Invalid order status transition`,
        },
        { status: 400 }
      );
    }

    const updateData: { status: string; deliveredAt?: Date; completedAt?: Date } = {
      status,
    };

    if (status === "Delivered") {
      updateData.deliveredAt = new Date();
    } else if (status === "Completed") {
      updateData.completedAt = new Date();
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const changed = await tx.order.updateMany({
        where: { id: order.id, status: order.status },
        data: updateData,
      });
      if (changed.count !== 1) {
        throw new OrderTransitionConflictError("Order state changed while this update was being saved. Refresh and try again.");
      }
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status,
          changedBy: userId,
          note: note || `Order status updated to ${status}`,
        },
      });
      return tx.order.findUnique({ where: { id: order.id } });
    });

    return NextResponse.json({
      success: true,
      message: `Xaaladda dalabka si guul leh ayaa loo cusboonaysiiyay (${status}) / Order status updated`,
      order: updatedOrder,
    });
  } catch (error: unknown) {
    if (error instanceof OrderTransitionConflictError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    const msg = error instanceof Error ? error.message : "Failed to update order status";
    console.error("[Update Order Status Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
