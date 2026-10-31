import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { getRefundActionTransition } from "@/lib/refund-policy";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

const RefundActionSchema = z.object({
  refundId: z.string().regex(/^[a-f\d]{24}$/i),
  action: z.enum(["approve", "reject", "complete"]),
  notes: z.string().trim().max(1000).optional(),
  externalReference: z.string().trim().min(4).max(120).optional(),
}).strict();

export async function GET() {
  try {
    const auth = await getPlatformStaffSession("finance:view_ledger");
    if ("response" in auth) return auth.response;

    const refunds = await prisma.refundRecord.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({
      success: true,
      refunds,
      total: refunds.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to load refunds";
    console.error("[Get Refunds Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getPlatformStaffSession("refunds:authorize");
    if ("response" in auth) return auth.response;
    const adminId = auth.session.user.id;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: "Invalid request body." }, { status: 400 });
    }
    const parsed = RefundActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { refundId, action, notes, externalReference } = parsed.data;
    if (action === "reject" && !notes) {
      return NextResponse.json({ success: false, error: "A reason is required to reject a refund." }, { status: 400 });
    }
    if (action === "complete" && !externalReference) {
      return NextResponse.json({ success: false, error: "An external transfer reference is required to record a completed refund." }, { status: 400 });
    }

    const refund = await prisma.refundRecord.findUnique({
      where: { id: refundId },
    });

    if (!refund) {
      return NextResponse.json(
        { success: false, error: "Refund record not found" },
        { status: 404 }
      );
    }

    const transition = getRefundActionTransition(refund.status, action);
    if (!transition) {
      const expectedAction = action === "approve" ? "approved" : action === "reject" ? "rejected" : "completed";
      return NextResponse.json(
        { success: false, error: `Refund is not eligible to be ${expectedAction}.` },
        { status: 409 }
      );
    }

    const updated = await prisma.refundRecord.updateMany({
      where: { id: refund.id, status: transition.expectedStatus },
      data: {
        status: transition.nextStatus,
        processedBy: adminId,
        processedAt: new Date(),
        ...(notes ? { notes } : {}),
        ...(action === "complete" ? { externalReference } : {}),
      },
    });
    if (updated.count !== 1) {
      return NextResponse.json({ success: false, error: "Refund state changed during review. Refresh and try again." }, { status: 409 });
    }
    await recordAuditEvent({
      actorId: adminId,
      actorRole: auth.session.user.role,
      action: `refund.${action}`,
      entityType: "RefundRecord",
      entityId: refund.id,
      metadata: {
        previousStatus: transition.expectedStatus,
        status: transition.nextStatus,
      },
    });
    const result = await prisma.refundRecord.findUnique({ where: { id: refund.id } });
    return NextResponse.json({
      success: true,
      message: action === "complete"
        ? "Refund completion recorded with the external transfer reference."
        : action === "approve" ? "Refund approved for external processing." : "Refund rejected.",
      refund: result,
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Process Refund Audit Error]:", error.cause);
      return NextResponse.json({
        success: false,
        error: "The refund action was applied, but its audit event was not recorded. Do not retry; contact an administrator.",
      }, { status: 503 });
    }
    const msg = error instanceof Error ? error.message : "Failed to process refund";
    console.error("[Process Refund Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
