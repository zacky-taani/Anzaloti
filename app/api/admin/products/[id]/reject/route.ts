import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

const RejectionSchema = z.object({
  reason: z.string().trim().min(5).max(1000),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getPlatformStaffSession("catalog:approve_products");
    if ("response" in auth) return auth.response;

    const productId = (await params).id;
    const body = await request.json();
    const validation = RejectionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }
    const { reason } = validation.data;

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    if (product.status !== "PendingApproval") {
      return NextResponse.json(
        { success: false, error: "Product is not awaiting approval." },
        { status: 409 }
      );
    }

    if (product.approvedVersion && product.pendingEditVersion) {
      let snapshot: unknown;
      try {
        snapshot = JSON.parse(product.approvedVersion);
      } catch {
        return NextResponse.json(
          { success: false, error: "Approved product snapshot is invalid; manual review is required." },
          { status: 409 }
        );
      }
      const parsed = z.object({
        nameEn: z.string(),
        nameSo: z.string(),
        descriptionEn: z.string().nullable(),
        descriptionSo: z.string().nullable(),
        condition: z.string(),
        categoryId: z.string(),
      }).safeParse(snapshot);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: "Approved product snapshot is invalid; manual review is required." },
          { status: 409 }
        );
      }
      const updated = await prisma.product.updateMany({
        where: { id: productId, status: "PendingApproval", pendingEditVersion: product.pendingEditVersion },
        data: {
          ...parsed.data,
          status: "Approved",
          pendingEditVersion: null,
          rejectionReason: `Edit rejected: ${reason}`,
        },
      });
      if (updated.count !== 1) {
        return NextResponse.json({ success: false, error: "Product approval state changed. Refresh and try again." }, { status: 409 });
      }
      const restored = await prisma.product.findUnique({ where: { id: productId } });
      if (!restored) {
        return NextResponse.json({ success: false, error: "Rejected product could not be reloaded." }, { status: 500 });
      }
      await recordAuditEvent({
        actorId: auth.session.user.id,
        actorRole: auth.session.user.role,
        action: "product.edit_rejected",
        entityType: "Product",
        entityId: productId,
        metadata: { shopId: restored.shopId, reason },
      });
      return NextResponse.json({
        success: true,
        message: "Product edit rejected; previously approved version remains published.",
        product: restored,
      });
    }

    const rejected = await prisma.product.updateMany({
      where: { id: productId, status: "PendingApproval", pendingEditVersion: null },
      data: {
        status: "Rejected",
        rejectionReason: reason,
      },
    });
    if (rejected.count !== 1) {
      return NextResponse.json({ success: false, error: "Product approval state changed. Refresh and try again." }, { status: 409 });
    }
    const updated = await prisma.product.findUnique({ where: { id: productId } });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Rejected product could not be reloaded." }, { status: 500 });
    }

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "product.rejected",
      entityType: "Product",
      entityId: productId,
      metadata: { shopId: updated.shopId, reason },
    });

    return NextResponse.json({
      success: true,
      message: `Alaabta "${updated.nameEn}" waa la diiday / Product rejected.`,
      product: updated,
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Admin Reject Product Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Product rejection was applied, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    const msg = error instanceof Error ? error.message : "Failed to reject product";
    console.error("[Admin Reject Product Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
