import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendLowStockAlertEmail } from "@/lib/email";
import { authorizeCronRequest } from "@/lib/cron-auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/cron/low-stock-alerts
 * Phase 5.5 / Analysis.md §7.2 item 5:
 * Checks all StockLevel records where available quantity <= lowStockThreshold.
 * Groups by branch, resolves shop owner and branch manager emails,
 * and sends bilingual low stock alert digest.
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
    // Fetch all stock levels
    const allStock = await prisma.stockLevel.findMany();
    const lowStockLevels = allStock.filter((sl) => sl.quantity <= sl.lowStockThreshold);

    if (lowStockLevels.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No low-stock items detected across branches.",
        processed: 0,
      });
    }

    // Group by branchId
    const byBranch = new Map<string, typeof lowStockLevels>();
    for (const sl of lowStockLevels) {
      const list = byBranch.get(sl.branchId) || [];
      list.push(sl);
      byBranch.set(sl.branchId, list);
    }

    let emailsSent = 0;

    for (const [branchId, levels] of byBranch.entries()) {
      const branch = await prisma.branch.findUnique({
        where: { id: branchId },
        include: {
          shop: true,
        },
      });

      if (!branch || !branch.shop) continue;

      // Find shop owner
      const shopOwner = await prisma.user.findUnique({
        where: { id: branch.shop.ownerId },
      });

      if (!shopOwner?.email) continue;

      // Find branch manager if assigned
      let managerEmail: string | null = null;
      if (branch.managerId) {
        const manager = await prisma.user.findUnique({
          where: { id: branch.managerId },
        });
        managerEmail = manager?.email || null;
      }

      // Enrich variant data
      const itemsForEmail: Array<{ sku: string; productName: string; quantity: number; threshold: number }> = [];

      for (const sl of levels) {
        const variant = await prisma.productVariant.findUnique({
          where: { id: sl.productVariantId },
          include: { product: true },
        });

        itemsForEmail.push({
          sku: variant?.sku || "SKU-UNKNOWN",
          productName: variant?.product?.nameEn || "Product",
          quantity: sl.quantity,
          threshold: sl.lowStockThreshold,
        });
      }

      // Send to shop owner
      await sendLowStockAlertEmail(
        shopOwner.email,
        branch.shop.name,
        branch.name,
        itemsForEmail
      );
      emailsSent++;

      // If branch manager has different email, also notify branch manager (Analysis.md §7.2 item 5)
      if (managerEmail && managerEmail !== shopOwner.email) {
        await sendLowStockAlertEmail(
          managerEmail,
          branch.shop.name,
          branch.name,
          itemsForEmail
        );
        emailsSent++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${lowStockLevels.length} low-stock item(s) across ${byBranch.size} branch(es). Sent ${emailsSent} alert email(s).`,
      lowStockCount: lowStockLevels.length,
      branchesCount: byBranch.size,
      emailsSent,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Low stock alert cron failed";
    console.error("[Cron Low Stock Alerts Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
