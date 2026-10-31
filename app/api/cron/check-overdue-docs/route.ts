import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { authorizeCronRequest } from "@/lib/cron-auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/check-overdue-docs
 * Phase 2.4: Auto-suspend shops where ExtraDocumentRequest deadline has passed and status is still "Pending".
 * Called by PM2 cron job (or Vercel Cron) on a schedule (e.g. every hour).
 * Protected by CRON_SECRET env variable.
 */
export async function GET(request: Request) {
  const authError = authorizeCronRequest(request);
  if (authError) return authError;
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  // Secure the endpoint: only allow calls with matching secret (optional in dev)
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();

    // Find all Pending extra doc requests whose deadline has passed
    const overdueRequests = await prisma.extraDocumentRequest.findMany({
      where: {
        status: "Pending",
        deadline: { lt: now },
      },
      include: {
        shop: { select: { id: true, name: true, status: true } },
      },
    });

    if (overdueRequests.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No overdue document requests found.",
        processed: 0,
      });
    }

    const results: { shopId: string; shopName: string; action: string }[] = [];

    for (const req of overdueRequests) {
      // Mark the extra doc request as Overdue
      await prisma.extraDocumentRequest.update({
        where: { id: req.id },
        data: { status: "Overdue" },
      });

      // Only suspend if shop is currently Approved
      if (req.shop.status === "Approved") {
        await prisma.shop.update({
          where: { id: req.shop.id },
          data: { status: "Suspended" },
        });

        results.push({ shopId: req.shop.id, shopName: req.shop.name, action: "suspended" });
        console.log(`[Cron Auto-Suspend] Shop '${req.shop.name}' suspended — overdue doc request ${req.id}`);
      } else {
        results.push({ shopId: req.shop.id, shopName: req.shop.name, action: "marked_overdue_only" });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${results.length} overdue document request(s).`,
      processed: results.length,
      results,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Cron job failed";
    console.error("[Cron Check Overdue Docs Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
