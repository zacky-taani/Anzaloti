import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { roundCurrency } from "@/lib/marketplace";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { sendManualPaymentStatusEmail } from "@/lib/email";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

const VerificationSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("confirm"),
    receiptId: z.string().trim().min(1).max(120),
    notes: z.string().trim().max(1000).optional(),
  }),
  z.object({
    action: z.literal("reject"),
    rejectionReason: z.string().trim().min(5).max(1000),
    notes: z.string().trim().max(1000).optional(),
  }),
]);

class PaymentTransitionError extends Error {}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getPlatformStaffSession("payments:verify");
    if ("response" in auth) return auth.response;

    const parsed = VerificationSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const paymentRequest = await prisma.manualPaymentRequest.findUnique({
      where: { id: (await params).id },
    });
    if (!paymentRequest) {
      return NextResponse.json({ success: false, error: "Payment request not found." }, { status: 404 });
    }
    const order = await prisma.order.findUnique({
      where: { id: paymentRequest.orderId },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ success: false, error: "Associated order not found." }, { status: 404 });
    }
    if (
      paymentRequest.status !== "Pending" ||
      order.status !== "PendingPayment" ||
      order.paymentStatus !== "UnderReview" ||
      roundCurrency(paymentRequest.amount) !== roundCurrency(order.total)
    ) {
      return NextResponse.json({ success: false, error: "Payment request or order state is no longer eligible for review." }, { status: 409 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const paymentUpdate = await tx.manualPaymentRequest.updateMany({
        where: { id: paymentRequest.id, status: "Pending" },
        data: {
          status: parsed.data.action === "confirm" ? "Confirmed" : "Rejected",
          reviewedBy: auth.session.user.id,
          reviewedAt: new Date(),
          notes: parsed.data.notes || null,
          ...(parsed.data.action === "reject" ? { rejectionReason: parsed.data.rejectionReason } : {}),
        },
      });
      if (paymentUpdate.count !== 1) {
        throw new PaymentTransitionError("Another admin has already reviewed this payment.");
      }

      const orderUpdate = await tx.order.updateMany({
        where: {
          id: order.id,
          status: "PendingPayment",
          paymentStatus: "UnderReview",
        },
        data: parsed.data.action === "confirm"
          ? { status: "Paid", paymentStatus: "Confirmed" }
          : {
              status: "Cancelled",
              paymentStatus: "Rejected",
              cancellationReason: parsed.data.rejectionReason,
              cancelledBy: auth.session.user.id,
            },
      });
      if (orderUpdate.count !== 1) {
        throw new PaymentTransitionError("Order state changed before this payment could be reviewed.");
      }

      if (parsed.data.action === "confirm") {
        await tx.payment.create({
          data: {
            orderId: order.id,
            amount: order.total,
            method: paymentRequest.method,
            referenceCode: paymentRequest.referenceCode,
            receiptId: parsed.data.receiptId,
            status: "Confirmed",
            confirmedBy: auth.session.user.id,
            confirmedAt: new Date(),
          },
        });
        await tx.commission.create({
          data: {
            orderId: order.id,
            shopId: order.shopId,
            productCommission: order.commissionProduct,
            deliveryCommission: order.commissionDelivery,
            total: roundCurrency(order.commissionProduct + order.commissionDelivery),
            rateProduct: 0.03,
            rateDelivery: 0.02,
          },
        });
        await tx.vendorPayout.create({
          data: {
            shopId: order.shopId,
            orderId: order.id,
            netAmount: order.vendorNet,
            status: "Held",
          },
        });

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
            throw new PaymentTransitionError("Reserved stock is inconsistent; payment was not confirmed.");
          }
          const updated = await tx.stockLevel.updateMany({
            where: {
              productVariantId: item.productVariantId,
              branchId: order.branchId,
              quantity: stock.quantity,
              reserved: stock.reserved,
            },
            data: { reserved: { decrement: reservedQuantity } },
          });
          if (updated.count !== 1) {
            throw new PaymentTransitionError("Reserved stock changed while confirming payment.");
          }
          await tx.stockMovement.create({
            data: {
              productVariantId: item.productVariantId,
              branchId: order.branchId,
              movementType: "Sale",
              quantityBefore: stock.quantity,
              quantityAfter: stock.quantity,
              delta: -reservedQuantity,
              actorId: auth.session.user.id,
              reason: "Payment confirmed; reserved stock converted to sale",
              referenceId: order.id,
            },
          });
        }

        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status: "Paid",
            changedBy: auth.session.user.id,
            note: `Payment confirmed. Receipt: ${parsed.data.receiptId}`,
          },
        });
        await tx.notificationLog.create({
          data: {
            userId: order.customerId,
            type: "payment",
            titleEn: "Payment confirmed",
            titleSo: "Lacag-bixinta waa la xaqiijiyay",
            bodyEn: `Payment for order ${order.orderNumber} has been confirmed.`,
            bodySo: `Lacag-bixinta dalabka ${order.orderNumber} waa la xaqiijiyay.`,
            linkUrl: `/orders/${order.id}`,
          },
        });
        return "Payment confirmed successfully.";
      }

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
          throw new PaymentTransitionError("Reserved stock is inconsistent; rejection was not applied.");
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
          throw new PaymentTransitionError("Reserved stock changed while rejecting payment.");
        }
        await tx.stockMovement.create({
          data: {
            productVariantId: item.productVariantId,
            branchId: order.branchId,
            movementType: "Adjustment",
            quantityBefore: stock.quantity,
            quantityAfter: stock.quantity + reservedQuantity,
            delta: reservedQuantity,
            actorId: auth.session.user.id,
            reason: "Payment rejected; stock reservation released",
            referenceId: order.id,
          },
        });
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: "Cancelled",
          changedBy: auth.session.user.id,
          note: `Payment rejected: ${parsed.data.rejectionReason}`,
        },
      });
      await tx.notificationLog.create({
        data: {
          userId: order.customerId,
          type: "payment",
          titleEn: "Payment could not be verified",
          titleSo: "Lacag-bixinta lama xaqiijin",
          bodyEn: `Payment for order ${order.orderNumber} was rejected: ${parsed.data.rejectionReason}`,
          bodySo: `Lacag-bixinta dalabka ${order.orderNumber} waa la diiday.`,
          linkUrl: `/orders/${order.id}`,
        },
      });
      return "Payment rejected and order cancelled.";
    });

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: parsed.data.action === "confirm" ? "payment.confirmed" : "payment.rejected",
      entityType: "ManualPaymentRequest",
      entityId: paymentRequest.id,
      metadata: {
        orderId: order.id,
        amount: paymentRequest.amount,
        referenceCode: paymentRequest.referenceCode,
        ...(parsed.data.action === "confirm"
          ? { receiptId: parsed.data.receiptId }
          : { rejectionReason: parsed.data.rejectionReason }),
      },
    });

    const customer = await prisma.user.findUnique({
      where: { id: order.customerId },
      select: { email: true },
    });
    const emailSent = customer
      ? await sendManualPaymentStatusEmail(
          customer.email,
          order.orderNumber,
          parsed.data.action === "confirm" ? "Confirmed" : "Rejected",
          parsed.data.action === "reject" ? parsed.data.rejectionReason : undefined,
        )
      : false;

    return NextResponse.json({
      success: true,
      message: result,
      emailSent,
      ...(emailSent ? {} : { warning: "Payment was updated, but the customer email could not be sent." }),
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Admin Payment Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Payment review was applied, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    if (error instanceof PaymentTransitionError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    console.error("[Admin Payment Verify Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to verify payment." }, { status: 500 });
  }
}
