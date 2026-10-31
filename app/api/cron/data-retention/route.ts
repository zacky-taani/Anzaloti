import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authorizeCronRequest } from "@/lib/cron-auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/data-retention
 * Phase 9.4 / Analysis.md §10.7 item 3:
 * Enforces platform data retention schedules:
 * - Temporary OTP / verification data: purged after 90 days
 * - Abandoned guest carts: purged after 30 days
 * - Financial/payout records: retained 7 years (protected)
 * - Orders/fulfillment: retained 5 years (protected)
 * - Audit trails: retained 2 years (protected)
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

    // 1. Purge OTP tokens older than 90 days
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const deletedOtps = await prisma.otpToken.deleteMany({
      where: {
        createdAt: {
          lt: ninetyDaysAgo,
        },
      },
    });

    // 2. Purge abandoned guest carts older than 30 days
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const deletedCarts = await prisma.cart.deleteMany({
      where: {
        customerId: null,
        updatedAt: {
          lt: thirtyDaysAgo,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Data retention cleanup complete. Purged ${deletedOtps.count} expired OTP(s) (>90d) and ${deletedCarts.count} abandoned guest cart(s) (>30d).`,
      purgedOtps: deletedOtps.count,
      purgedCarts: deletedCarts.count,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Data retention cron failed";
    console.error("[Cron Data Retention Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
