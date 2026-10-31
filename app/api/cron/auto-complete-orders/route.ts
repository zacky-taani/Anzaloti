import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DISPUTE_WINDOW_HOURS } from "@/lib/marketplace";
import { authorizeCronRequest } from "@/lib/cron-auth";
import { isEligibleForPayoutRelease } from "@/lib/payout-policy";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/auto-complete-orders
 * Phase 7.4 / Analysis.md §9.6:
 * Auto-transitions orders from "Delivered" to "Completed" after the 48-hour dispute window
 * expires without an open dispute. Releases vendor payouts from "Held" to "Released".
 * Protected by CRON_SECRET.
 */
export async function GET(request: Request) {
  const authError = authorizeCronRequest(request);
  if (authError) return authError;
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const disputeWindowCutoff = new Date(now.getTime() - DISPUTE_WINDOW_HOURS * 60 * 60 * 1000);

    // Find all Delivered orders where delivery happened more than 48 hours ago
    const deliveredOrders = await prisma.order.findMany({
      where: {
        status: "Delivered",
        deliveredAt: {
          lte: disputeWindowCutoff,
        },
      },
    });

    if (deliveredOrders.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No delivered orders currently eligible for auto-completion.",
        completedCount: 0,
      });
    }

    let completedCount = 0;

    for (const order of deliveredOrders) {
      if (!isEligibleForPayoutRelease(order.deliveredAt, now)) continue;
      // Check if there is an active dispute for this order
      const activeDispute = await prisma.dispute.findFirst({
        where: {
          orderId: order.id,
          status: { in: ["Open", "ShopResponded", "Escalated"] },
        },
      });

      if (activeDispute) {
        // Skip completion while dispute is under arbitration
        continue;
      }

      // Execute atomic transition to Completed and release vendor payout
      await prisma.$transaction([
        prisma.order.update({
          where: { id: order.id },
          data: {
            status: "Completed",
            completedAt: now,
          },
        }),
        prisma.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status: "Completed",
            changedBy: "SYSTEM_CRON",
            note: "Auto-completed: 48-hour dispute window elapsed with zero disputes filed",
          },
        }),
        prisma.vendorPayout.updateMany({
          where: {
            orderId: order.id,
            status: "Held",
          },
          data: {
            status: "Released",
            releaseDate: now,
          },
        }),
      ]);

      completedCount++;
    }

    return NextResponse.json({
      success: true,
      message: `Successfully auto-completed ${completedCount} order(s) after 48-hour dispute window.`,
      completedCount,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Auto-complete cron failed";
    console.error("[Cron Auto-Complete Orders Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
