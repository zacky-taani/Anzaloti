import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { canAccessVendorBranch, getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

const CancellationSchema = z.object({
  action: z.enum(["cancel", "request", "approve", "reject"]).optional(),
  reason: z.string().trim().max(1000).optional(),
}).strict();

class CancellationConflictError extends Error {}

export async function POST(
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

    const parsed = CancellationSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: (await params).id },
      include: { items: true },
    });
    if (!order) return NextResponse.json({ success: false, error: "Order not found." }, { status: 404 });

    const actor = auth.session.user;
    const action = parsed.data.action || "cancel";
    const isCustomer = actor.role === UserRole.Customer && order.customerId === actor.id;
    const vendorAccess = actor.role === UserRole.ShopOwner || actor.role === UserRole.ShopStaff
      ? await getVendorAccess(actor.id)
      : null;
    const isAuthorizedVendor = Boolean(
      vendorAccess &&
      vendorAccess.shopId === order.shopId &&
      canAccessVendorBranch(vendorAccess, order.branchId) &&
      (vendorAccess.isOwner || hasVendorPermission(vendorAccess, "orders:cancel"))
    );
    const isAdmin = actor.role === UserRole.SystemAdmin;
    if (!isCustomer && !isAuthorizedVendor && !isAdmin) {
      return NextResponse.json({ success: false, error: "Order not found." }, { status: 404 });
    }

    if (action === "request") {
      if (!isCustomer) return NextResponse.json({ success: false, error: "Only the customer may request cancellation." }, { status: 403 });
      if (["Cancelled", "Completed", "Delivered", "Expired"].includes(order.status)) {
        return NextResponse.json({ success: false, error: `Order cannot be cancelled while ${order.status}.` }, { status: 409 });
      }
      if (["PendingPayment", "Paid"].includes(order.status)) {
        return NextResponse.json({ success: false, error: "This order can be cancelled directly without shop approval." }, { status: 400 });
      }
      if (order.cancellationRequestedAt) {
        return NextResponse.json({ success: false, error: "A cancellation request is already awaiting review." }, { status: 409 });
      }
      const requestedAt = new Date();
      const requested = await prisma.$transaction(async (tx) => {
        const changed = await tx.order.updateMany({
          where: { id: order.id, status: order.status, cancellationRequestedAt: null },
          data: {
            cancellationRequestReason: parsed.data.reason || "Customer requested cancellation",
            cancellationRequestedAt: requestedAt,
          },
        });
        if (changed.count !== 1) return false;
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status: order.status,
            changedBy: actor.id,
            note: "Customer requested cancellation; awaiting shop review.",
          },
        });
        return true;
      });
      if (!requested) return NextResponse.json({ success: false, error: "Order changed while submitting the cancellation request." }, { status: 409 });
      return NextResponse.json({ success: true, message: "Cancellation request sent to the shop for review." }, { status: 202 });
    }

    if (action === "approve" || action === "reject") {
      if (!isAuthorizedVendor && !isAdmin) {
        return NextResponse.json({ success: false, error: "Shop or administrator review is required." }, { status: 403 });
      }
      if (!order.cancellationRequestedAt) {
        return NextResponse.json({ success: false, error: "No pending cancellation request exists for this order." }, { status: 409 });
      }
      if (action === "reject") {
        const rejected = await prisma.$transaction(async (tx) => {
          const changed = await tx.order.updateMany({
            where: { id: order.id, status: order.status, cancellationRequestedAt: order.cancellationRequestedAt },
            data: { cancellationRequestReason: null, cancellationRequestedAt: null },
          });
          if (changed.count !== 1) return false;
          await tx.orderStatusHistory.create({
            data: {
              orderId: order.id,
              status: order.status,
              changedBy: actor.id,
              note: parsed.data.reason ? `Cancellation request rejected: ${parsed.data.reason}` : "Cancellation request rejected by shop.",
            },
          });
          return true;
        });
        if (!rejected) return NextResponse.json({ success: false, error: "Cancellation request changed while being reviewed." }, { status: 409 });
        return NextResponse.json({ success: true, message: "Cancellation request rejected." });
      }
    }

    if (["Cancelled", "Completed", "Delivered", "Expired"].includes(order.status)) {
      return NextResponse.json({ success: false, error: `Order cannot be cancelled while ${order.status}.` }, { status: 409 });
    }
    if (isCustomer && !["PendingPayment", "Paid"].includes(order.status)) {
      return NextResponse.json({ success: false, error: "Only the shop or admin may cancel an order after processing begins." }, { status: 403 });
    }

    const reason = action === "approve"
      ? order.cancellationRequestReason || "Shop approved customer cancellation"
      : parsed.data.reason || "Order cancelled";
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const changed = await tx.order.updateMany({
        where: {
          id: order.id,
          status: order.status,
          paymentStatus: order.paymentStatus,
          ...(action === "approve" ? { cancellationRequestedAt: order.cancellationRequestedAt } : {}),
        },
        data: {
          status: "Cancelled",
          cancellationReason: reason,
          cancelledBy: actor.id,
          cancellationRequestReason: null,
          cancellationRequestedAt: null,
        },
      });
      if (changed.count !== 1) throw new CancellationConflictError("Order state changed. Refresh and try again.");

      if (order.status === "PendingPayment") {
        for (const item of order.items) {
          const reservedQuantity = item.reservedQuantity || (item.isBackordered ? 0 : item.quantity);
          if (reservedQuantity === 0) continue;
          const stock = await tx.stockLevel.findUnique({
            where: {
              productVariantId_branchId: {
                productVariantId: item.productVariantId,
                branchId: order.branchId,
              },
            },
          });
          if (!stock || stock.reserved < reservedQuantity) {
            throw new CancellationConflictError("Reserved stock is inconsistent; cancellation was not applied.");
          }
          const released = await tx.stockLevel.updateMany({
            where: {
              productVariantId: item.productVariantId,
              branchId: order.branchId,
              quantity: stock.quantity,
              reserved: stock.reserved,
            },
            data: {
              quantity: { increment: reservedQuantity },
              reserved: { decrement: reservedQuantity },
            },
          });
          if (released.count !== 1) {
            throw new CancellationConflictError("Stock changed during cancellation. Please retry.");
          }
          await tx.stockMovement.create({
            data: {
              productVariantId: item.productVariantId,
              branchId: order.branchId,
              movementType: "Adjustment",
              quantityBefore: stock.quantity,
              quantityAfter: stock.quantity + reservedQuantity,
              delta: reservedQuantity,
              actorId: actor.id,
              reason: "Order cancelled; reservation released",
              referenceId: order.id,
            },
          });
        }
        if (order.paymentStatus === "UnderReview") {
          await tx.manualPaymentRequest.updateMany({
            where: { orderId: order.id, status: "Pending" },
            data: {
              status: "Rejected",
              rejectionReason: reason,
              reviewedBy: actor.id,
              reviewedAt: new Date(),
            },
          });
        }
      }

      if (order.paymentStatus === "Confirmed") {
        if (["Paid", "Processing", "ReadyForPickup", "ReadyForDelivery"].includes(order.status)) {
          for (const item of order.items) {
            const restockQuantity = item.reservedQuantity || (item.isBackordered ? 0 : item.quantity);
            if (restockQuantity === 0) continue;
            const stock = await tx.stockLevel.findUnique({
              where: {
                productVariantId_branchId: {
                  productVariantId: item.productVariantId,
                  branchId: order.branchId,
                },
              },
            });
            if (!stock) {
              throw new CancellationConflictError("Stock record is missing; cancellation was not applied.");
            }
            const restocked = await tx.stockLevel.updateMany({
              where: {
                productVariantId: item.productVariantId,
                branchId: order.branchId,
                quantity: stock.quantity,
              },
              data: { quantity: { increment: restockQuantity } },
            });
            if (restocked.count !== 1) {
              throw new CancellationConflictError("Stock changed during cancellation. Please retry.");
            }
            await tx.stockMovement.create({
              data: {
                productVariantId: item.productVariantId,
                branchId: order.branchId,
                movementType: "Restock",
                quantityBefore: stock.quantity,
                quantityAfter: stock.quantity + restockQuantity,
                delta: restockQuantity,
                actorId: actor.id,
                reason: "Paid order cancelled before dispatch; stock restored",
                referenceId: order.id,
              },
            });
          }
        }
        await tx.refundRecord.create({
          data: {
            orderId: order.id,
            amount: order.total,
            reason,
            status: "Pending",
          },
        });
        await tx.vendorPayout.updateMany({
          where: { orderId: order.id, status: "Held" },
          data: { status: "Disputed" },
        });
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: "Cancelled",
          changedBy: actor.id,
          note: reason,
        },
      });
      return tx.order.findUnique({ where: { id: order.id }, include: { items: true } });
    });

    return NextResponse.json({ success: true, message: "Order cancelled successfully.", order: updatedOrder });
  } catch (error: unknown) {
    if (error instanceof CancellationConflictError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    console.error("[Cancel Order Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to cancel order." }, { status: 500 });
  }
}
