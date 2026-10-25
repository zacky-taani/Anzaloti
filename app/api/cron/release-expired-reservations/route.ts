import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import prisma from "@/lib/prisma";
import { RESERVATION_TIMEOUT_MS, EXTENDED_HOLD_MS } from "@/lib/inventory";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/release-expired-reservations
 * Phase 5.2 / Analysis.md §7.2 item 1:
 * Unpaid orders hold stock for 15 minutes.
 * If payment is "Processing" or "UnderReview", hold is extended up to 30 minutes.
 * Otherwise, release reserved stock back to available inventory and expire the order.
 * Protected by CRON_SECRET.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.error("[Cron Release Expired Reservations Error]: CRON_SECRET is not configured.");
    return NextResponse.json({ success: false, error: "Cron authentication is not configured." }, { status: 503 });
  }
  const expectedAuth = Buffer.from(`Bearer ${cronSecret}`);
  const suppliedAuth = Buffer.from(authHeader || "");
  if (expectedAuth.length !== suppliedAuth.length || !timingSafeEqual(expectedAuth, suppliedAuth)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = Date.now();

    // Find orders still in PendingPayment
    const pendingOrders = await prisma.order.findMany({
      where: {
        status: "PendingPayment",
        createdAt: { lte: new Date(now - RESERVATION_TIMEOUT_MS) },
      },
      include: {
        items: true,
      },
      take: 500,
    });

    let expiredCount = 0;
    let extendedCount = 0;

    for (const order of pendingOrders) {
      const orderAgeMs = now - new Date(order.createdAt).getTime();

      // If payment is UnderReview or Processing, allow up to 30 minutes (EXTENDED_HOLD_MS)
      const isProcessing = order.paymentStatus === "UnderReview";
      const maxAllowedHold = isProcessing ? EXTENDED_HOLD_MS : RESERVATION_TIMEOUT_MS;

      if (orderAgeMs > maxAllowedHold) {
        const expired = await prisma.$transaction(async (tx) => {
          const changed = await tx.order.updateMany({
            where: {
              id: order.id,
              status: "PendingPayment",
              paymentStatus: order.paymentStatus,
              createdAt: order.createdAt,
            },
            data: {
              status: "Expired",
              cancellationReason: "Payment window timed out",
            },
          });
          if (changed.count !== 1) return false;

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
              throw new Error(`Reserved stock inconsistency on expired order ${order.id}.`);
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
              throw new Error(`Stock changed while expiring order ${order.id}.`);
            }
            await tx.stockMovement.create({
              data: {
                productVariantId: item.productVariantId,
                branchId: order.branchId,
                movementType: "Adjustment",
                quantityBefore: stock.quantity,
                quantityAfter: stock.quantity + reservedQuantity,
                delta: reservedQuantity,
                actorId: "SYSTEM_CRON",
                reason: "Expired checkout reservation released",
                referenceId: order.id,
              },
            });
          }
          await tx.manualPaymentRequest.updateMany({
            where: { orderId: order.id, status: "Pending" },
            data: { status: "Rejected", rejectionReason: "Order payment window expired", reviewedAt: new Date() },
          });
          return true;
        });

        if (expired) expiredCount++;
      } else if (isProcessing && orderAgeMs > RESERVATION_TIMEOUT_MS) {
        // Extended hold active
        extendedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${pendingOrders.length} pending order(s). Expired & released: ${expiredCount}, Extended holds: ${extendedCount}`,
      expiredCount,
      extendedCount,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Release expired reservations cron failed";
    console.error("[Cron Release Expired Reservations Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
