import { z } from "zod";
import prisma from "./prisma";

// ── Constants ──────────────────────────────────────────────────────

export const RESERVATION_TIMEOUT_MS = 15 * 60 * 1000;  // 15 minutes
export const EXTENDED_HOLD_MS = 30 * 60 * 1000;        // 30 minutes
export const MINOR_VARIANCE_AMOUNT = 50;                // $50 threshold
export const MINOR_VARIANCE_UNITS = 5;                  // 5-unit threshold

export const STOCK_MOVEMENT_TYPES = [
  "Sale", "Restock", "TransferOut", "TransferIn", "Adjustment", "WriteOff",
] as const;

export type StockMovementType = (typeof STOCK_MOVEMENT_TYPES)[number];

export const TRANSFER_STATUSES = [
  "Requested", "Approved", "Dispatched", "Received", "Cancelled",
] as const;

export type TransferStatus = (typeof TRANSFER_STATUSES)[number];

export const COUNT_STATUSES = [
  "Draft", "PendingApproval", "Approved", "Applied",
] as const;

export type CountStatus = (typeof COUNT_STATUSES)[number];

// ── Zod Schemas ────────────────────────────────────────────────────

export const StockLevelCreateSchema = z.object({
  productVariantId: z.string({ error: "Product variant is required" }),
  branchId: z.string({ error: "Branch is required" }),
  quantity: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(5),
  allowBackorders: z.boolean().default(false),
});

export const StockLevelUpdateSchema = z.object({
  quantity: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  allowBackorders: z.boolean().optional(),
});

export const TransferItemSchema = z.object({
  variantId: z.string(),
  quantity: z.number().int().positive("Transfer quantity must be positive"),
  sku: z.string().optional(),
});

export const TransferCreateSchema = z.object({
  sourceBranchId: z.string({ error: "Source branch required" }),
  destBranchId: z.string({ error: "Destination branch required" }),
  items: z.array(TransferItemSchema).min(1, "At least one item required").refine(
    (items) => new Set(items.map((item) => item.variantId)).size === items.length,
    "Each variant can only appear once in a transfer."
  ),
  notes: z.string().optional(),
});

export const CountItemSchema = z.object({
  variantId: z.string(),
  expectedQty: z.number().int().min(0),
  actualQty: z.number().int().min(0),
});

export const CountCreateSchema = z.object({
  branchId: z.string({ error: "Branch is required" }),
  items: z.array(CountItemSchema).min(1, "At least one item required").refine(
    (items) => new Set(items.map((item) => item.variantId)).size === items.length,
    "Each variant can only appear once in a count."
  ),
  notes: z.string().optional(),
});

export const RestockCreateSchema = z.object({
  branchId: z.string({ error: "Branch is required" }),
  productVariantId: z.string({ error: "Product variant is required" }),
  quantity: z.number().int().positive("Restock quantity must be positive"),
  supplier: z.string().optional(),
  notes: z.string().optional(),
});

// ── Stock Reservation Engine ───────────────────────────────────────
// Per Analysis.md §7.2 item 1:
// - On checkout: atomically reserve stock (decrement available, increment reserved)
// - 15-min timeout: if PendingPayment, release
// - Payment Processing: extend hold to 30 min
// - Payment confirmed: write StockMovement(Sale)
// - Cancellation: release back to available

/**
 * Atomically reserve stock for a checkout
 * Decrements quantity (available), increments reserved
 */
export async function reserveStock(
  variantId: string,
  branchId: string,
  qty: number,
  actorId: string = "SYSTEM",
  orderId?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!Number.isInteger(qty) || qty <= 0) return { success: false, error: "Reservation quantity must be positive." };
    return await prisma.$transaction(async (tx) => {
      const stockLevel = await tx.stockLevel.findUnique({
        where: { productVariantId_branchId: { productVariantId: variantId, branchId } },
      });
      if (!stockLevel) return { success: false, error: "Stock level record not found for this variant/branch" };
      if (stockLevel.quantity < qty && !stockLevel.allowBackorders) {
        return { success: false, error: `Insufficient stock. Available: ${stockLevel.quantity}, Requested: ${qty}` };
      }

      const newAvailable = Math.max(stockLevel.quantity - qty, 0);
      const updated = await tx.stockLevel.updateMany({
        where: {
          productVariantId: variantId,
          branchId,
          quantity: stockLevel.quantity,
          reserved: stockLevel.reserved,
        },
        data: { quantity: newAvailable, reserved: { increment: qty } },
      });
      if (updated.count !== 1) return { success: false, error: "Stock changed; retry the reservation." };
      await tx.stockMovement.create({
        data: {
          productVariantId: variantId,
          branchId,
          movementType: "Sale",
          quantityBefore: stockLevel.quantity,
          quantityAfter: newAvailable,
          delta: -qty,
          actorId,
          reason: "Stock reserved for order",
          referenceId: orderId,
        },
      });
      return { success: true };
    });
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Reservation failed" };
  }
}

/**
 * Release reserved stock back to available (on cancellation or timeout)
 */
export async function releaseReservation(
  variantId: string,
  branchId: string,
  qty: number,
  actorId: string = "SYSTEM",
  orderId?: string,
  reason = "Reservation released"
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!Number.isInteger(qty) || qty < 0) return { success: false, error: "Release quantity cannot be negative." };
    if (qty === 0) return { success: true };
    return await prisma.$transaction(async (tx) => {
      const stockLevel = await tx.stockLevel.findUnique({
        where: { productVariantId_branchId: { productVariantId: variantId, branchId } },
      });
      if (!stockLevel) return { success: false, error: "Stock level not found" };
      if (stockLevel.reserved < qty) return { success: false, error: "Reserved stock is insufficient for release." };

      const newAvailable = stockLevel.quantity + qty;
      const updated = await tx.stockLevel.updateMany({
        where: {
          productVariantId: variantId,
          branchId,
          quantity: stockLevel.quantity,
          reserved: stockLevel.reserved,
        },
        data: { quantity: newAvailable, reserved: { decrement: qty } },
      });
      if (updated.count !== 1) return { success: false, error: "Stock changed; retry the release." };
      await tx.stockMovement.create({
        data: {
          productVariantId: variantId,
          branchId,
          movementType: "Adjustment",
          quantityBefore: stockLevel.quantity,
          quantityAfter: newAvailable,
          delta: qty,
          actorId,
          reason,
          referenceId: orderId,
        },
      });
      return { success: true };
    });
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Release failed" };
  }
}

/**
 * Confirm sale — convert reserved to sold (decrement reserved, write Sale movement)
 */
export async function confirmSale(
  variantId: string,
  branchId: string,
  qty: number,
  actorId: string = "SYSTEM",
  orderId?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (!Number.isInteger(qty) || qty < 0) return { success: false, error: "Sale quantity cannot be negative." };
    if (qty === 0) return { success: true };
    return await prisma.$transaction(async (tx) => {
      const stockLevel = await tx.stockLevel.findUnique({
        where: { productVariantId_branchId: { productVariantId: variantId, branchId } },
      });
      if (!stockLevel || stockLevel.reserved < qty) {
        return { success: false, error: "Reserved stock is insufficient to confirm sale." };
      }
      const updated = await tx.stockLevel.updateMany({
        where: {
          productVariantId: variantId,
          branchId,
          quantity: stockLevel.quantity,
          reserved: stockLevel.reserved,
        },
        data: { reserved: { decrement: qty } },
      });
      if (updated.count !== 1) return { success: false, error: "Stock changed; retry sale confirmation." };
      await tx.stockMovement.create({
        data: {
          productVariantId: variantId,
          branchId,
          movementType: "Sale",
          quantityBefore: stockLevel.quantity,
          quantityAfter: stockLevel.quantity,
          delta: -qty,
          actorId,
          reason: "Payment confirmed — sale completed",
          referenceId: orderId,
        },
      });
      return { success: true };
    });
  } catch (error: unknown) {
    return { success: false, error: error instanceof Error ? error.message : "Sale confirmation failed" };
  }
}

// ── 3-Stage Inter-Branch Transfer ──────────────────────────────────
// Per Analysis.md §7.2 item 3:
// Stage 1 (Approved): Deduct Source available → add to inTransit
// Stage 2 (Dispatched): Physical movement; no stock change
// Stage 3 (Received): Deduct inTransit → add to Destination available
// Cancellation: Move inTransit back to Source available

export interface TransferItem {
  variantId: string;
  quantity: number;
  sku?: string;
}

/**
 * Stage 1: Approve transfer — deduct from source, add to inTransit
 */
export async function approveTransfer(
  transferId: string,
  approverId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.$transaction(async (tx) => {
      const transfer = await tx.inventoryTransfer.findUnique({ where: { id: transferId } });
      if (!transfer) throw new Error("Transfer not found.");
      const claimed = await tx.inventoryTransfer.updateMany({
        where: { id: transferId, status: "Requested" },
        data: { status: "Approved", approvedBy: approverId },
      });
      if (claimed.count !== 1) throw new Error(`Transfer state changed; current status is ${transfer.status}.`);

      const items: TransferItem[] = JSON.parse(transfer.items);
      for (const item of items) {
        const stockLevel = await tx.stockLevel.findUnique({
          where: { productVariantId_branchId: { productVariantId: item.variantId, branchId: transfer.sourceBranchId } },
        });
        if (!stockLevel || stockLevel.quantity < item.quantity) {
          throw new Error(`Insufficient stock for variant ${item.variantId}. Available: ${stockLevel?.quantity ?? 0}, requested: ${item.quantity}.`);
        }
        const changed = await tx.stockLevel.updateMany({
          where: { id: stockLevel.id, quantity: stockLevel.quantity, inTransit: stockLevel.inTransit },
          data: { quantity: { decrement: item.quantity }, inTransit: { increment: item.quantity } },
        });
        if (changed.count !== 1) throw new Error(`Stock changed for variant ${item.variantId}; retry the transfer.`);
        await tx.stockMovement.create({
          data: {
            productVariantId: item.variantId,
            branchId: transfer.sourceBranchId,
            movementType: "TransferOut",
            quantityBefore: stockLevel.quantity,
            quantityAfter: stockLevel.quantity - item.quantity,
            delta: -item.quantity,
            actorId: approverId,
            reason: `Transfer approved to branch ${transfer.destBranchId}`,
            referenceId: transferId,
          },
        });
      }
    });

    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Approval failed" };
  }
}

/**
 * Stage 2: Mark transfer as dispatched — physical movement, no stock change
 */
export async function dispatchTransfer(
  transferId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const updated = await prisma.inventoryTransfer.updateMany({
      where: { id: transferId, status: "Approved" },
      data: { status: "Dispatched" },
    });
    if (updated.count !== 1) return { success: false, error: "Transfer is not approved or its state changed. Refresh and retry." };
    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Dispatch failed" };
  }
}

/**
 * Stage 3: Receive transfer — deduct inTransit, add to destination available
 */
export async function receiveTransfer(
  transferId: string,
  receiverId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.$transaction(async (tx) => {
      const transfer = await tx.inventoryTransfer.findUnique({ where: { id: transferId } });
      if (!transfer) throw new Error("Transfer not found.");
      const claimed = await tx.inventoryTransfer.updateMany({
        where: { id: transferId, status: "Dispatched" },
        data: { status: "Received" },
      });
      if (claimed.count !== 1) throw new Error(`Transfer state changed; current status is ${transfer.status}.`);
      const items: TransferItem[] = JSON.parse(transfer.items);

      for (const item of items) {
        const sourceStock = await tx.stockLevel.findUnique({
          where: { productVariantId_branchId: { productVariantId: item.variantId, branchId: transfer.sourceBranchId } },
        });
        if (!sourceStock || sourceStock.inTransit < item.quantity) {
          throw new Error(`In-transit stock is insufficient for variant ${item.variantId}.`);
        }
        const sourceChanged = await tx.stockLevel.updateMany({
          where: { id: sourceStock.id, inTransit: sourceStock.inTransit },
          data: { inTransit: { decrement: item.quantity } },
        });
        if (sourceChanged.count !== 1) throw new Error(`In-transit stock changed for variant ${item.variantId}; retry receipt.`);

        const destinationStock = await tx.stockLevel.findUnique({
          where: { productVariantId_branchId: { productVariantId: item.variantId, branchId: transfer.destBranchId } },
        });
        if (destinationStock) {
          const destinationChanged = await tx.stockLevel.updateMany({
            where: { id: destinationStock.id, quantity: destinationStock.quantity },
            data: { quantity: { increment: item.quantity } },
          });
          if (destinationChanged.count !== 1) throw new Error(`Destination stock changed for variant ${item.variantId}; retry receipt.`);
        } else {
          await tx.stockLevel.create({
            data: {
              productVariantId: item.variantId,
              branchId: transfer.destBranchId,
              quantity: item.quantity,
              reserved: 0,
              inTransit: 0,
              lowStockThreshold: 5,
              allowBackorders: false,
            },
          });
        }
        await tx.stockMovement.create({
          data: {
            productVariantId: item.variantId,
            branchId: transfer.destBranchId,
            movementType: "TransferIn",
            quantityBefore: destinationStock?.quantity ?? 0,
            quantityAfter: (destinationStock?.quantity ?? 0) + item.quantity,
            delta: item.quantity,
            actorId: receiverId,
            reason: `Received from branch ${transfer.sourceBranchId}`,
            referenceId: transferId,
          },
        });
      }
    });

    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Receive failed" };
  }
}

/**
 * Cancel transfer — move inTransit back to source available
 * Only allowed when status is Requested, Approved, or Dispatched
 */
export async function cancelTransfer(
  transferId: string,
  actorId: string,
  reason = "Transfer cancelled"
): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.$transaction(async (tx) => {
      const transfer = await tx.inventoryTransfer.findUnique({ where: { id: transferId } });
      if (!transfer) throw new Error("Transfer not found.");
      const cancelled = await tx.inventoryTransfer.updateMany({
        where: { id: transferId, status: { in: ["Requested", "Approved", "Dispatched"] } },
        data: { status: "Cancelled" },
      });
      if (cancelled.count !== 1) throw new Error(`Cannot cancel transfer with status: ${transfer.status}.`);
      if (transfer.status !== "Approved" && transfer.status !== "Dispatched") return;

      const items: TransferItem[] = JSON.parse(transfer.items);
      for (const item of items) {
        const stockLevel = await tx.stockLevel.findUnique({
          where: { productVariantId_branchId: { productVariantId: item.variantId, branchId: transfer.sourceBranchId } },
        });
        if (!stockLevel || stockLevel.inTransit < item.quantity) {
          throw new Error(`In-transit stock is insufficient to cancel variant ${item.variantId}.`);
        }
        const changed = await tx.stockLevel.updateMany({
          where: { id: stockLevel.id, quantity: stockLevel.quantity, inTransit: stockLevel.inTransit },
          data: {
            quantity: { increment: item.quantity },
            inTransit: { decrement: item.quantity },
          },
        });
        if (changed.count !== 1) throw new Error(`Stock changed while cancelling variant ${item.variantId}; retry cancellation.`);
        await tx.stockMovement.create({
          data: {
            productVariantId: item.variantId,
            branchId: transfer.sourceBranchId,
            movementType: "Adjustment",
            quantityBefore: stockLevel.quantity,
            quantityAfter: stockLevel.quantity + item.quantity,
            delta: item.quantity,
            actorId,
            reason,
            referenceId: transferId,
          },
        });
      }
    });

    return { success: true };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Cancellation failed" };
  }
}

// ── Physical Stock Counting ────────────────────────────────────────
// Per Analysis.md §7.2 item 4:
// Minor variance (<$50 or <5 units): Branch Manager approves → immediate adjustment
// Major variance (≥$50): Flags for Shop Owner approval before update

export interface CountItem {
  variantId: string;
  expectedQty: number;
  actualQty: number;
  variance?: number;
  unitPrice?: number;
}

/**
 * Determine if a count requires Shop Owner approval (major variance)
 * Returns true if any item has a variance ≥ $50 value or ≥ 5 units
 */
export function requiresOwnerApproval(
  items: CountItem[],
  avgUnitPrice = 10 // Default average unit price if not available
): boolean {
  for (const item of items) {
    const variance = Math.abs((item.actualQty ?? 0) - (item.expectedQty ?? 0));
    const varianceValue = variance * (item.unitPrice ?? avgUnitPrice);

    if (varianceValue >= MINOR_VARIANCE_AMOUNT || variance >= MINOR_VARIANCE_UNITS) {
      return true;
    }
  }
  return false;
}

/**
 * Apply a physical count — adjust stock levels and write movements
 */
export async function applyPhysicalCount(
  countId: string,
  actorId: string
): Promise<{ success: boolean; error?: string; adjusted: number }> {
  try {
    const adjusted = await prisma.$transaction(async (tx) => {
      const count = await tx.inventoryCount.findUnique({ where: { id: countId } });
      if (!count) throw new Error("Count not found.");
      const claimed = await tx.inventoryCount.updateMany({
        where: { id: countId, status: "Approved" },
        data: { status: "Applied" },
      });
      if (claimed.count !== 1) {
        throw new Error(`Count must be approved and not previously applied. Status: ${count.status}`);
      }

      const items: CountItem[] = JSON.parse(count.items);
      if (!Array.isArray(items)) throw new Error("Count items are invalid.");
      let adjustedCount = 0;
      for (const item of items) {
        const variance = item.actualQty - item.expectedQty;
        if (variance === 0) continue;

        const stockLevel = await tx.stockLevel.findUnique({
          where: { productVariantId_branchId: { productVariantId: item.variantId, branchId: count.branchId } },
        });
        if (!stockLevel && item.expectedQty !== 0) {
          throw new Error(`Stock changed after the count for variant ${item.variantId}. Conduct a new count.`);
        }
        if (stockLevel && stockLevel.quantity !== item.expectedQty) {
          throw new Error(`Stock changed after the count for variant ${item.variantId}. Conduct a new count.`);
        }

        if (stockLevel) {
          const changed = await tx.stockLevel.updateMany({
            where: { id: stockLevel.id, quantity: item.expectedQty },
            data: { quantity: item.actualQty },
          });
          if (changed.count !== 1) throw new Error(`Stock changed while applying variant ${item.variantId}. Retry the count.`);
        } else if (item.actualQty > 0) {
          await tx.stockLevel.create({
            data: {
              productVariantId: item.variantId,
              branchId: count.branchId,
              quantity: item.actualQty,
              reserved: 0,
              inTransit: 0,
              lowStockThreshold: 5,
              allowBackorders: false,
            },
          });
        }
        await tx.stockMovement.create({
          data: {
            productVariantId: item.variantId,
            branchId: count.branchId,
            movementType: "Adjustment",
            quantityBefore: item.expectedQty,
            quantityAfter: item.actualQty,
            delta: variance,
            actorId,
            reason: `Physical count adjustment (Count #${countId})`,
            referenceId: countId,
          },
        });
        adjustedCount++;
      }
      return adjustedCount;
    });
    return { success: true, adjusted };
  } catch (err: any) {
    return { success: false, error: err.message || "Apply count failed", adjusted: 0 };
  }
}

// ── Restock ────────────────────────────────────────────────────────

/**
 * Restock a variant at a branch — increment available + write movement
 */
export async function restockVariant(
  variantId: string,
  branchId: string,
  shopId: string,
  qty: number,
  actorId: string,
  supplier?: string,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Upsert stock level
    const existing = await prisma.stockLevel.findUnique({
      where: {
        productVariantId_branchId: {
          productVariantId: variantId,
          branchId,
        },
      },
    });

    const qtyBefore = existing?.quantity ?? 0;
    const qtyAfter = qtyBefore + qty;

    const ops: any[] = [];

    if (existing) {
      ops.push(
        prisma.stockLevel.update({
          where: {
            productVariantId_branchId: {
              productVariantId: variantId,
              branchId,
            },
          },
          data: { quantity: { increment: qty } },
        })
      );
    } else {
      ops.push(
        prisma.stockLevel.create({
          data: {
            productVariantId: variantId,
            branchId,
            quantity: qty,
            reserved: 0,
            inTransit: 0,
            lowStockThreshold: 5,
            allowBackorders: false,
          },
        })
      );
    }

    ops.push(
      prisma.stockMovement.create({
        data: {
          productVariantId: variantId,
          branchId,
          movementType: "Restock",
          quantityBefore: qtyBefore,
          quantityAfter: qtyAfter,
          delta: qty,
          actorId,
          reason: supplier ? `Restock from supplier: ${supplier}` : "Restock",
        },
      }),
      prisma.restockRecord.create({
        data: {
          branchId,
          shopId,
          productVariantId: variantId,
          quantity: qty,
          supplier: supplier || null,
          receivedBy: actorId,
          notes: notes || null,
        },
      })
    );

    await prisma.$transaction(ops);

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Restock failed" };
  }
}

// ── Low Stock Detection ────────────────────────────────────────────

/**
 * Find all stock levels at or below their low-stock threshold
 * Used by the cron worker and vendor dashboard
 */
export async function getLowStockItems(shopId?: string): Promise<any[]> {
  try {
    const stockLevels = await prisma.stockLevel.findMany();
    const lowStock = stockLevels.filter(sl => sl.quantity <= sl.lowStockThreshold);
    return lowStock;
  } catch (error) {
    console.error("[getLowStockItems Error]:", error);
    return [];
  }
}
