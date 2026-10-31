import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";
import { canAccessVendorBranch, getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";
import {
  TransferCreateSchema,
  approveTransfer,
  dispatchTransfer,
  receiveTransfer,
  cancelTransfer,
} from "@/lib/inventory";

const TransferActionSchema = z.object({
  transferId: z.string().regex(/^[a-f\d]{24}$/i),
  action: z.enum(["approve", "dispatch", "receive", "cancel"]),
  reason: z.string().trim().min(5).max(500).optional(),
}).strict();

// GET /api/vendor/inventory/transfers — list transfers for the shop
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const access = await getVendorAccess(session.user.id);
    if (!access || (!hasVendorPermission(access, "inventory:view") && !hasVendorPermission(access, "inventory:transfer"))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const shop = await prisma.shop.findFirst({
      where: { id: access.shopId },
      include: { branches: true },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: any = {
      shopId: shop.id,
      ...(access.isOwner ? {} : {
        OR: [
          { sourceBranchId: { in: access.branchIds } },
          { destBranchId: { in: access.branchIds } },
        ],
      }),
    };
    if (status) where.status = status;

    const transfers = await prisma.inventoryTransfer.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    // Enrich with branch names
    const enriched = transfers.map((t) => ({
      ...t,
      items: JSON.parse(t.items),
      sourceBranch: shop.branches.find((b) => b.id === t.sourceBranchId),
      destBranch: shop.branches.find((b) => b.id === t.destBranchId),
    }));

    return NextResponse.json({ transfers: enriched });
  } catch (error: any) {
    console.error("[Transfers GET]", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch transfers" },
      { status: 500 }
    );
  }
}

// POST /api/vendor/inventory/transfers — create a new transfer request
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const access = await getVendorAccess(session.user.id);
    if (!access || !hasVendorPermission(access, "inventory:transfer")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const shop = await prisma.shop.findFirst({
      where: { id: access.shopId },
      include: { branches: true },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = TransferCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Validate branches belong to this shop
    const sourceBranch = shop.branches.find(
      (b) => b.id === parsed.data.sourceBranchId
    );
    const destBranch = shop.branches.find(
      (b) => b.id === parsed.data.destBranchId
    );

    if (!sourceBranch || !destBranch ||
      !canAccessVendorBranch(access, parsed.data.sourceBranchId) ||
      !canAccessVendorBranch(access, parsed.data.destBranchId)) {
      return NextResponse.json(
        { error: "Source or destination branch not found in your shop" },
        { status: 404 }
      );
    }

    if (parsed.data.sourceBranchId === parsed.data.destBranchId) {
      return NextResponse.json(
        { error: "Source and destination branch must be different" },
        { status: 400 }
      );
    }

    // Verify stock exists at source for all items
    for (const item of parsed.data.items) {
      const variant = await prisma.productVariant.findFirst({
        where: { id: item.variantId, product: { shopId: shop.id } },
        select: { id: true },
      });
      if (!variant) {
        return NextResponse.json({ error: "One or more transfer variants do not belong to this shop." }, { status: 400 });
      }
      const sl = await prisma.stockLevel.findUnique({
        where: {
          productVariantId_branchId: {
            productVariantId: item.variantId,
            branchId: parsed.data.sourceBranchId,
          },
        },
      });

      if (!sl || sl.quantity < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for variant ${item.variantId} at source branch. Available: ${sl?.quantity ?? 0}, Requested: ${item.quantity}`,
          },
          { status: 400 }
        );
      }
    }

    const transfer = await prisma.inventoryTransfer.create({
      data: {
        shopId: shop.id,
        sourceBranchId: parsed.data.sourceBranchId,
        destBranchId: parsed.data.destBranchId,
        requestedBy: access.userId,
        items: JSON.stringify(parsed.data.items),
        notes: parsed.data.notes,
      },
    });

    await recordAuditEvent({
      actorId: access.userId,
      actorRole: session.user.role,
      action: "inventory_transfer.created",
      entityType: "InventoryTransfer",
      entityId: transfer.id,
      metadata: {
        shopId: shop.id,
        sourceBranchId: transfer.sourceBranchId,
        destBranchId: transfer.destBranchId,
        itemCount: parsed.data.items.length,
      },
    });

    return NextResponse.json(
      { message: "Transfer request created", transfer },
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof AuditLogError) {
      console.error("[Transfers Audit Error]:", error.cause);
      return NextResponse.json({ error: "Transfer request was created, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    console.error("[Transfers POST]", error);
    return NextResponse.json(
      { error: error.message || "Failed to create transfer" },
      { status: 500 }
    );
  }
}

// PATCH /api/vendor/inventory/transfers — change transfer status
export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const access = await getVendorAccess(session.user.id);
    if (!access?.isOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const parsedAction = TransferActionSchema.safeParse(await request.json());
    if (!parsedAction.success) {
      return NextResponse.json({ error: parsedAction.error.issues[0]?.message || "Invalid transfer action." }, { status: 400 });
    }
    const { transferId, action: transferAction, reason } = parsedAction.data;

    // Verify transfer belongs to user's shop
    const transfer = await prisma.inventoryTransfer.findUnique({
      where: { id: transferId },
    });

    if (!transfer) {
      return NextResponse.json({ error: "Transfer not found" }, { status: 404 });
    }

    const shop = await prisma.shop.findFirst({
      where: { id: access.shopId },
    });

    if (!shop || transfer.shopId !== shop.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (
      !canAccessVendorBranch(access, transfer.sourceBranchId) ||
      !canAccessVendorBranch(access, transfer.destBranchId)
    ) {
      return NextResponse.json({ error: "Transfer not found" }, { status: 404 });
    }

    let result;

    switch (transferAction) {
      case "approve":
        result = await approveTransfer(transferId, access.userId);
        break;
      case "dispatch":
        result = await dispatchTransfer(transferId);
        break;
      case "receive":
        result = await receiveTransfer(transferId, access.userId);
        break;
      case "cancel":
        result = await cancelTransfer(transferId, access.userId, reason);
        break;
      default:
        return NextResponse.json(
          { error: `Invalid action: ${transferAction}. Must be: approve, dispatch, receive, cancel` },
          { status: 400 }
        );
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    await recordAuditEvent({
      actorId: access.userId,
      actorRole: session.user.role,
      action: `inventory_transfer.${{
        approve: "approved",
        dispatch: "dispatched",
        receive: "received",
        cancel: "cancelled",
      }[transferAction]}`,
      entityType: "InventoryTransfer",
      entityId: transfer.id,
      metadata: {
        shopId: shop.id,
        previousStatus: transfer.status,
        ...(transferAction === "cancel" && reason ? { reason } : {}),
      },
    });

    return NextResponse.json({
      message: `Transfer ${transferAction}d successfully`,
    });
  } catch (error: any) {
    if (error instanceof AuditLogError) {
      console.error("[Transfers Audit Error]:", error.cause);
      return NextResponse.json({ error: "Transfer status was changed, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    console.error("[Transfers PATCH]", error);
    return NextResponse.json(
      { error: error.message || "Failed to update transfer" },
      { status: 500 }
    );
  }
}
