import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const stockLevels = new Map<string, {
    id: string;
    productVariantId: string;
    branchId: string;
    quantity: number;
    reserved: number;
    inTransit: number;
    allowBackorders: boolean;
  }>();
  const transfer = {
    id: "transfer-1",
    status: "Requested",
    sourceBranchId: "branch-source",
    destBranchId: "branch-dest",
    items: JSON.stringify([{ variantId: "variant-1", quantity: 3 }]),
  };

  const findStock = vi.fn(async ({ where }: { where: Record<string, unknown> }) => {
    const compound = where.productVariantId_branchId as
      | { productVariantId: string; branchId: string }
      | undefined;
    if (compound) return stockLevels.get(`${compound.productVariantId}:${compound.branchId}`) || null;
    const id = where.id;
    return [...stockLevels.values()].find((stock) => stock.id === id) || null;
  });

  const updateStock = vi.fn(async ({
    where,
    data,
  }: {
    where: Record<string, unknown>;
    data: Record<string, unknown>;
  }) => {
    const stock = [...stockLevels.values()].find((candidate) => candidate.id === where.id) ||
      [...stockLevels.values()].find((candidate) =>
        candidate.productVariantId === where.productVariantId &&
        candidate.branchId === where.branchId
      );
    if (!stock) return { count: 0 };
    for (const key of ["quantity", "reserved", "inTransit"] as const) {
      if (where[key] !== undefined && where[key] !== stock[key]) return { count: 0 };
    }

    for (const key of ["quantity", "reserved", "inTransit"] as const) {
      const change = data[key];
      if (typeof change === "number") stock[key] = change;
      else if (change && typeof change === "object") {
        const operations = change as { increment?: number; decrement?: number };
        stock[key] += operations.increment || 0;
        stock[key] -= operations.decrement || 0;
      }
    }
    return { count: 1 };
  });

  const updateTransfer = vi.fn(async ({
    where,
    data,
  }: {
    where: { id: string; status?: string | { in: string[] } };
    data: Record<string, unknown>;
  }) => {
    const statusMatches = typeof where.status === "string"
      ? transfer.status === where.status
      : where.status?.in.includes(transfer.status) ?? true;
    if (where.id !== transfer.id || !statusMatches) return { count: 0 };
    Object.assign(transfer, data);
    return { count: 1 };
  });

  const tx = {
    inventoryTransfer: {
      findUnique: vi.fn(async () => ({ ...transfer })),
      updateMany: updateTransfer,
    },
    stockLevel: { findUnique: findStock, updateMany: updateStock },
    stockMovement: { create: vi.fn(async () => ({})) },
  };
  const prisma = {
    $transaction: vi.fn(async (operation: (transaction: typeof tx) => Promise<unknown>) => operation(tx)),
    inventoryTransfer: { updateMany: updateTransfer },
    stockLevel: { findUnique: findStock, updateMany: updateStock },
    stockMovement: { create: vi.fn(async () => ({})) },
  };
  return { prisma, stockLevels, transfer, updateStock, updateTransfer };
});

vi.mock("../lib/prisma", () => ({ default: mocks.prisma }));

import {
  approveTransfer,
  dispatchTransfer,
  receiveTransfer,
  reserveStock,
  releaseReservation,
} from "../lib/inventory";

describe("Phase 14 inventory transactions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.stockLevels.clear();
    mocks.stockLevels.set("variant-1:branch-source", {
      id: "source-stock",
      productVariantId: "variant-1",
      branchId: "branch-source",
      quantity: 10,
      reserved: 0,
      inTransit: 0,
      allowBackorders: false,
    });
    mocks.stockLevels.set("variant-1:branch-dest", {
      id: "dest-stock",
      productVariantId: "variant-1",
      branchId: "branch-dest",
      quantity: 2,
      reserved: 0,
      inTransit: 0,
      allowBackorders: false,
    });
    Object.assign(mocks.transfer, {
      status: "Requested",
      sourceBranchId: "branch-source",
      destBranchId: "branch-dest",
      items: JSON.stringify([{ variantId: "variant-1", quantity: 3 }]),
    });
  });

  it("reserves and releases stock through the atomic conditional update path", async () => {
    const reserved = await reserveStock("variant-1", "branch-source", 4, "test-user", "order-1");
    expect(reserved.success).toBe(true);
    expect(mocks.stockLevels.get("variant-1:branch-source")).toMatchObject({
      quantity: 6,
      reserved: 4,
    });

    const released = await releaseReservation("variant-1", "branch-source", 4, "test-user", "order-1");
    expect(released.success).toBe(true);
    expect(mocks.stockLevels.get("variant-1:branch-source")).toMatchObject({
      quantity: 10,
      reserved: 0,
    });
  });

  it("runs the approve, dispatch, and receive stages once with the expected stock ledger", async () => {
    expect(await approveTransfer("transfer-1", "owner-1")).toEqual({ success: true });
    expect(mocks.transfer.status).toBe("Approved");
    expect(mocks.stockLevels.get("variant-1:branch-source")).toMatchObject({
      quantity: 7,
      inTransit: 3,
    });
    expect(await approveTransfer("transfer-1", "owner-1")).toMatchObject({ success: false });

    expect(await dispatchTransfer("transfer-1")).toEqual({ success: true });
    expect(mocks.transfer.status).toBe("Dispatched");
    expect(mocks.stockLevels.get("variant-1:branch-source")).toMatchObject({
      quantity: 7,
      inTransit: 3,
    });
    expect(await dispatchTransfer("transfer-1")).toMatchObject({ success: false });

    expect(await receiveTransfer("transfer-1", "receiver-1")).toEqual({ success: true });
    expect(mocks.transfer.status).toBe("Received");
    expect(mocks.stockLevels.get("variant-1:branch-source")).toMatchObject({
      quantity: 7,
      inTransit: 0,
    });
    expect(mocks.stockLevels.get("variant-1:branch-dest")).toMatchObject({
      quantity: 5,
    });
    expect(await receiveTransfer("transfer-1", "receiver-1")).toMatchObject({ success: false });
  });
});
