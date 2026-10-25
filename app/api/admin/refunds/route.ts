import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await getPlatformStaffSession("finance:view_ledger");
    if ("response" in auth) return auth.response;

    const refunds = await prisma.refundRecord.findMany({
      orderBy: { createdAt: "desc" },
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

    const body = await request.json();
    const { refundId, action } = body; // action: "process" | "reject"

    const refund = await prisma.refundRecord.findUnique({
      where: { id: refundId },
    });

    if (!refund) {
      return NextResponse.json(
        { success: false, error: "Refund record not found" },
        { status: 404 }
      );
    }

    if (refund.status === "Completed") {
      return NextResponse.json(
        { success: false, error: "Refund is already completed" },
        { status: 400 }
      );
    }

    // Idempotent retry logic per plan.md §9.5: max 3 attempts
    if (refund.retryCount >= 3) {
      await prisma.refundRecord.update({
        where: { id: refund.id },
        data: { status: "Failed", notes: "Max 3 retry attempts exceeded" },
      });
      return NextResponse.json(
        {
          success: false,
          error: "Xadka tijaabooyinka dib-u-celinta (3 jeer) waa la dhaafeeyay / Maximum retry limit (3) exceeded",
        },
        { status: 400 }
      );
    }

    if (action === "reject") {
      const updated = await prisma.refundRecord.update({
        where: { id: refund.id },
        data: {
          status: "Rejected",
          processedBy: adminId,
          processedAt: new Date(),
        },
      });
      return NextResponse.json({ success: true, message: "Refund rejected", refund: updated });
    }

    // Process refund
    const updated = await prisma.refundRecord.update({
      where: { id: refund.id },
      data: {
        status: "Completed",
        retryCount: refund.retryCount + 1,
        processedBy: adminId,
        processedAt: new Date(),
        notes: `Refund processed to original mobile money method`,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Lacag-celinta si guul leh ayaa loo fuliyay / Refund completed successfully",
      refund: updated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to process refund";
    console.error("[Process Refund Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
