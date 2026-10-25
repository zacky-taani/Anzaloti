import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { MIN_PAYOUT_AMOUNT, roundCurrency } from "@/lib/marketplace";
import { getAuthorizedSession } from "@/lib/api-auth";
import { encryptPayoutAccount, PayoutEncryptionConfigError } from "@/lib/payout-encryption";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

const WithdrawalSchema = z.object({
  paymentMethod: z.enum(["EVC_PLUS", "ZAAD", "SAHAL"]),
  paymentAccount: z.string().trim().min(6).max(30).regex(/^\+?[0-9][0-9\s-]*$/),
});

class WithdrawalConflictError extends Error {}

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: "A valid JSON request body is required." }, { status: 400 });
    }
    const parsed = WithdrawalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Select a supported mobile-money provider and enter a valid account number." }, { status: 400 });
    }
    let encryptedAccount: string;
    try {
      encryptedAccount = encryptPayoutAccount(parsed.data.paymentAccount);
    } catch (error) {
      if (error instanceof PayoutEncryptionConfigError) {
        return NextResponse.json({ success: false, error: "Payout requests are unavailable until secure account encryption is configured." }, { status: 503 });
      }
      throw error;
    }

    const shop = await prisma.shop.findFirst({
      where: { ownerId: auth.session.user.id, ...(auth.session.user.shopId ? { id: auth.session.user.shopId } : {}) },
      select: { id: true },
    });
    if (!shop) {
      return NextResponse.json({ success: false, error: "An active shop owned by this account is required." }, { status: 403 });
    }

    const releasedPayouts = await prisma.vendorPayout.findMany({
      where: { shopId: shop.id, status: "Released", payoutBatchId: null },
      select: { id: true, netAmount: true },
    });
    const totalAvailable = roundCurrency(releasedPayouts.reduce((sum, payout) => sum + payout.netAmount, 0));
    if (totalAvailable < MIN_PAYOUT_AMOUNT) {
      return NextResponse.json({
        success: false,
        error: `Available balance ($${totalAvailable}) is below the $${MIN_PAYOUT_AMOUNT} minimum threshold.`,
      }, { status: 400 });
    }

    const batchNumber = `WDR-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
    const payoutIds = releasedPayouts.map((payout) => payout.id);
    const batch = await prisma.$transaction(async (tx) => {
      const created = await tx.payoutBatch.create({
        data: {
          batchNumber,
          processedBy: auth.session.user.id,
          totalVendors: 1,
          totalAmount: totalAvailable,
          status: "PendingApproval",
          paymentMethod: parsed.data.paymentMethod,
          paymentAccount: encryptedAccount,
          notes: "Vendor withdrawal request; funds remain unpaid pending review and external transfer.",
        },
      });
      const claimed = await tx.vendorPayout.updateMany({
        where: { id: { in: payoutIds }, shopId: shop.id, status: "Released", payoutBatchId: null },
        data: { payoutBatchId: created.id },
      });
      if (claimed.count !== payoutIds.length) {
        throw new WithdrawalConflictError("Payout eligibility changed while creating the request. Refresh and try again.");
      }
      return created;
    });

    return NextResponse.json({
      success: true,
      message: `Withdrawal request of $${totalAvailable} submitted for administrative review. Funds have not been transferred.`,
      batch: {
        id: batch.id,
        batchNumber: batch.batchNumber,
        totalAmount: batch.totalAmount,
        status: batch.status,
      },
    }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof PayoutEncryptionConfigError) {
      return NextResponse.json({ success: false, error: "Payout requests are unavailable until secure account encryption is configured." }, { status: 503 });
    }
    if (error instanceof WithdrawalConflictError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    console.error("[Vendor Withdrawal Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to submit withdrawal request." }, { status: 500 });
  }
}
