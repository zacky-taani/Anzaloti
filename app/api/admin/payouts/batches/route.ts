import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { MIN_PAYOUT_AMOUNT, roundCurrency } from "@/lib/marketplace";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { decryptPayoutAccount, PayoutEncryptionConfigError } from "@/lib/payout-encryption";

export const dynamic = "force-dynamic";

const BatchActionSchema = z.object({
  batchId: z.string().regex(/^[a-f\d]{24}$/i),
  action: z.enum(["approve", "reject"]),
  notes: z.string().trim().max(1000).optional(),
});

class BatchTransitionError extends Error {}

export async function GET() {
  try {
    const auth = await getPlatformStaffSession("finance:review_payouts");
    if ("response" in auth) return auth.response;

    const batches = await prisma.payoutBatch.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
    const batchIds = batches.map((batch) => batch.id);
    const payouts = batchIds.length
      ? await prisma.vendorPayout.findMany({ where: { payoutBatchId: { in: batchIds } } })
      : [];
    const shopIds = [...new Set(payouts.map((payout) => payout.shopId))];
    const shops = shopIds.length
      ? await prisma.shop.findMany({ where: { id: { in: shopIds } }, select: { id: true, name: true } })
      : [];
    const shopNames = new Map(shops.map((shop) => [shop.id, shop.name]));

    return NextResponse.json({
      success: true,
      batches: batches.map((batch) => ({
        ...batch,
        paymentAccount: batch.paymentAccount ? decryptPayoutAccount(batch.paymentAccount) : null,
        payouts: payouts
          .filter((payout) => payout.payoutBatchId === batch.id)
          .map((payout) => ({ ...payout, shopName: shopNames.get(payout.shopId) || "Shop" })),
      })),
    });
  } catch (error: unknown) {
    if (error instanceof PayoutEncryptionConfigError) {
      return NextResponse.json({ success: false, error: "Payout account encryption is not configured; secure payout details cannot be read." }, { status: 503 });
    }
    console.error("[Get Payout Batches Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load payout batches." }, { status: 500 });
  }
}

export async function POST() {
  try {
    const auth = await getPlatformStaffSession("finance:review_payouts");
    if ("response" in auth) return auth.response;
    const adminId = auth.session.user.id;

    const releasedPayouts = await prisma.vendorPayout.findMany({
      where: { status: "Released", payoutBatchId: null },
    });
    if (releasedPayouts.length === 0) {
      return NextResponse.json({ success: false, error: "No released payouts are available for batching." }, { status: 409 });
    }

    const shopTotals = new Map<string, { total: number; payoutIds: string[] }>();
    for (const payout of releasedPayouts) {
      const current = shopTotals.get(payout.shopId) || { total: 0, payoutIds: [] };
      current.total = roundCurrency(current.total + payout.netAmount);
      current.payoutIds.push(payout.id);
      shopTotals.set(payout.shopId, current);
    }

    const eligiblePayoutIds = [...shopTotals.values()]
      .filter((entry) => entry.total >= MIN_PAYOUT_AMOUNT)
      .flatMap((entry) => entry.payoutIds);
    const totalAmount = roundCurrency(
      releasedPayouts
        .filter((payout) => eligiblePayoutIds.includes(payout.id))
        .reduce((sum, payout) => sum + payout.netAmount, 0)
    );
    const totalVendors = [...shopTotals.values()].filter((entry) => entry.total >= MIN_PAYOUT_AMOUNT).length;
    if (eligiblePayoutIds.length === 0) {
      return NextResponse.json(
        { success: false, error: `No shop has reached the $${MIN_PAYOUT_AMOUNT} payout minimum.` },
        { status: 409 }
      );
    }

    const batchNumber = `BATCH-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
    const batch = await prisma.$transaction(async (tx) => {
      const created = await tx.payoutBatch.create({
        data: {
          batchNumber,
          processedBy: adminId,
          totalVendors,
          totalAmount,
          status: "PendingApproval",
          notes: `Prepared settlement batch; payout still requires approval${totalAmount > 1000 ? " from a second admin" : ""}.`,
        },
      });
      const claimed = await tx.vendorPayout.updateMany({
        where: { id: { in: eligiblePayoutIds }, status: "Released", payoutBatchId: null },
        data: { payoutBatchId: created.id },
      });
      if (claimed.count !== eligiblePayoutIds.length) {
        throw new BatchTransitionError("Payout eligibility changed while creating this batch. Retry.");
      }
      return created;
    });

    return NextResponse.json({
      success: true,
      message: `Payout batch ${batchNumber} is waiting for approval.`,
      batch,
      eligibleVendorsCount: totalVendors,
    }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof BatchTransitionError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    console.error("[Create Payout Batch Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to prepare payout batch." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getPlatformStaffSession("finance:review_payouts");
    if ("response" in auth) return auth.response;
    const parsed = BatchActionSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }
    const { batchId, action, notes } = parsed.data;
    const batch = await prisma.payoutBatch.findUnique({ where: { id: batchId } });
    if (!batch) return NextResponse.json({ success: false, error: "Payout batch not found." }, { status: 404 });
    if (batch.status !== "PendingApproval") {
      return NextResponse.json({ success: false, error: "Payout batch is no longer awaiting approval." }, { status: 409 });
    }
    if (action === "approve" && batch.totalAmount > 1000 && batch.processedBy === auth.session.user.id) {
      return NextResponse.json({ success: false, error: "A different System Admin must approve batches over $1,000." }, { status: 403 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const changed = await tx.payoutBatch.updateMany({
        where: { id: batch.id, status: "PendingApproval" },
        data: {
          status: action === "approve" ? "Approved" : "Rejected",
          approvedBy: auth.session.user.id,
          notes: notes || batch.notes,
        },
      });
      if (changed.count !== 1) return false;
      if (action === "reject") {
        await tx.vendorPayout.updateMany({
          where: { payoutBatchId: batch.id, status: "Released" },
          data: { payoutBatchId: null },
        });
      }
      return true;
    });
    if (!result) return NextResponse.json({ success: false, error: "Another admin already reviewed this batch." }, { status: 409 });

    return NextResponse.json({
      success: true,
      message: action === "approve" ? "Payout batch approved for external payment." : "Payout batch rejected and returned to the release queue.",
    });
  } catch (error: unknown) {
    console.error("[Review Payout Batch Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to review payout batch." }, { status: 500 });
  }
}
