import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { MIN_PAYOUT_AMOUNT, roundCurrency } from "@/lib/marketplace";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { canApproveHighValuePayout } from "@/lib/payout-approval";
import { decryptPayoutAccount, PayoutEncryptionConfigError } from "@/lib/payout-encryption";
import { UserRole } from "@/types";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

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
        paymentAccount:
          auth.session.user.role === UserRole.SystemAdmin && batch.paymentAccount
            ? decryptPayoutAccount(batch.paymentAccount)
            : null,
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

    const payoutHeldShops = await prisma.shop.findMany({
      where: { status: "Closed", payoutHoldUntil: { gt: new Date() } },
      select: { id: true },
    });
    const releasedPayouts = await prisma.vendorPayout.findMany({
      where: {
        status: "Released",
        payoutBatchId: null,
        ...(payoutHeldShops.length
          ? { shopId: { notIn: payoutHeldShops.map((shop) => shop.id) } }
          : {}),
      },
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

    await recordAuditEvent({
      actorId: adminId,
      actorRole: auth.session.user.role,
      action: "payout_batch.created",
      entityType: "PayoutBatch",
      entityId: batch.id,
      metadata: { totalAmount, totalVendors, payoutCount: eligiblePayoutIds.length },
    });

    return NextResponse.json({
      success: true,
      message: `Payout batch ${batchNumber} is waiting for approval.`,
      batch,
      eligibleVendorsCount: totalVendors,
    }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Create Payout Batch Audit Error]:", error.cause);
      return NextResponse.json({
        success: false,
        error: "The payout batch was created, but its audit event was not recorded. Do not retry; contact an administrator.",
      }, { status: 503 });
    }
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
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { batchId, action, notes } = parsed.data;
    const batch = await prisma.payoutBatch.findUnique({ where: { id: batchId } });
    if (!batch) return NextResponse.json({ success: false, error: "Payout batch not found." }, { status: 404 });
    if (batch.status !== "PendingApproval") {
      return NextResponse.json({ success: false, error: "Payout batch is no longer awaiting approval." }, { status: 409 });
    }
    if (action === "approve" && !canApproveHighValuePayout(
      batch.totalAmount,
      batch.processedBy,
      auth.session.user.id,
      auth.session.user.role,
    )) {
      return NextResponse.json({ success: false, error: "A different System Admin must approve batches over $1,000." }, { status: 403 });
    }
    if (action === "approve") {
      const batchPayouts = await prisma.vendorPayout.findMany({
        where: { payoutBatchId: batch.id },
        select: { shopId: true },
      });
      const heldShop = await prisma.shop.findFirst({
        where: {
          id: { in: [...new Set(batchPayouts.map((payout) => payout.shopId))] },
          status: "Closed",
          payoutHoldUntil: { gt: new Date() },
        },
        select: { payoutHoldUntil: true },
      });
      if (heldShop) {
        return NextResponse.json({
          success: false,
          error: `This payout batch contains a closed shop and cannot be approved before ${heldShop.payoutHoldUntil?.toISOString()}.`,
        }, { status: 409 });
      }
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

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: action === "approve" ? "payout_batch.approved" : "payout_batch.rejected",
      entityType: "PayoutBatch",
      entityId: batch.id,
      metadata: {
        amount: batch.totalAmount,
        previousStatus: batch.status,
        status: action === "approve" ? "Approved" : "Rejected",
      },
    });

    return NextResponse.json({
      success: true,
      message: action === "approve" ? "Payout batch approved for external payment." : "Payout batch rejected and returned to the release queue.",
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Review Payout Batch Audit Error]:", error.cause);
      return NextResponse.json({
        success: false,
        error: "The payout batch review was applied, but its audit event was not recorded. Do not retry; contact an administrator.",
      }, { status: 503 });
    }
    console.error("[Review Payout Batch Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to review payout batch." }, { status: 500 });
  }
}
