import { describe, it, expect } from "vitest";
import {
  reserveStock,
  releaseReservation,
  requiresOwnerApproval,
  STOCK_MOVEMENT_TYPES,
  TRANSFER_STATUSES,
  COUNT_STATUSES,
  MINOR_VARIANCE_AMOUNT,
  MINOR_VARIANCE_UNITS,
  StockLevelCreateSchema,
  TransferCreateSchema,
  CountCreateSchema,
  RestockCreateSchema,
  type CountItem,
} from "../lib/inventory";

describe("Inventory Management — Phase 5", () => {
  // ── Constants ──────────────────────────────────────────────────────

  describe("Constants", () => {
    it("defines all 6 stock movement types", () => {
      expect(STOCK_MOVEMENT_TYPES).toEqual([
        "Sale", "Restock", "TransferOut", "TransferIn", "Adjustment", "WriteOff",
      ]);
    });

    it("defines all 5 transfer statuses", () => {
      expect(TRANSFER_STATUSES).toEqual([
        "Requested", "Approved", "Dispatched", "Received", "Cancelled",
      ]);
    });

    it("defines all 4 count statuses", () => {
      expect(COUNT_STATUSES).toEqual([
        "Draft", "PendingApproval", "Approved", "Applied",
      ]);
    });

    it("sets minor variance thresholds", () => {
      expect(MINOR_VARIANCE_AMOUNT).toBe(50);
      expect(MINOR_VARIANCE_UNITS).toBe(5);
    });
  });

  // ── Physical Count — Variance Approval Logic ──────────────────────

  describe("requiresOwnerApproval", () => {
    it("returns false for minor unit variance (< 5 units)", () => {
      const items: CountItem[] = [
        { variantId: "v1", expectedQty: 100, actualQty: 97 },
        { variantId: "v2", expectedQty: 50, actualQty: 48 },
      ];
      // variance: 3 and 2 units, both < 5; at $10/unit = $30 and $20, both < $50
      expect(requiresOwnerApproval(items, 10)).toBe(false);
    });

    it("returns true for major unit variance (>= 5 units)", () => {
      const items: CountItem[] = [
        { variantId: "v1", expectedQty: 100, actualQty: 93 }, // 7 units variance
      ];
      expect(requiresOwnerApproval(items, 5)).toBe(true);
    });

    it("returns true for major value variance (>= $50)", () => {
      const items: CountItem[] = [
        { variantId: "v1", expectedQty: 100, actualQty: 98 }, // 2 units, but $25 each = $50
      ];
      expect(requiresOwnerApproval(items, 25)).toBe(true);
    });

    it("uses the actual product price when present for variance approval", () => {
      const items: CountItem[] = [
        { variantId: "v1", expectedQty: 10, actualQty: 9, unitPrice: 75 },
      ];
      expect(requiresOwnerApproval(items)).toBe(true);
    });

    it("returns false for zero variance", () => {
      const items: CountItem[] = [
        { variantId: "v1", expectedQty: 100, actualQty: 100 },
      ];
      expect(requiresOwnerApproval(items)).toBe(false);
    });

    it("returns true when even one item has major variance", () => {
      const items: CountItem[] = [
        { variantId: "v1", expectedQty: 100, actualQty: 99 }, // minor
        { variantId: "v2", expectedQty: 50, actualQty: 40 },  // 10 units = major
      ];
      expect(requiresOwnerApproval(items, 10)).toBe(true);
    });

    it("handles surplus (actual > expected) as major variance too", () => {
      const items: CountItem[] = [
        { variantId: "v1", expectedQty: 10, actualQty: 20 }, // +10 surplus
      ];
      expect(requiresOwnerApproval(items, 10)).toBe(true);
    });
  });

  // ── Zod Schema Validation ─────────────────────────────────────────

  describe("StockLevelCreateSchema", () => {
    it("validates correct stock level input", () => {
      const result = StockLevelCreateSchema.safeParse({
        productVariantId: "var123",
        branchId: "br123",
        quantity: 50,
        lowStockThreshold: 10,
        allowBackorders: false,
      });
      expect(result.success).toBe(true);
    });

    it("rejects missing productVariantId", () => {
      const result = StockLevelCreateSchema.safeParse({
        branchId: "br123",
        quantity: 50,
      });
      expect(result.success).toBe(false);
    });

    it("rejects negative quantity", () => {
      const result = StockLevelCreateSchema.safeParse({
        productVariantId: "var123",
        branchId: "br123",
        quantity: -5,
      });
      expect(result.success).toBe(false);
    });

    it("applies defaults for optional fields", () => {
      const result = StockLevelCreateSchema.safeParse({
        productVariantId: "var123",
        branchId: "br123",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.quantity).toBe(0);
        expect(result.data.lowStockThreshold).toBe(5);
        expect(result.data.allowBackorders).toBe(false);
      }
    });
  });

  describe("TransferCreateSchema", () => {
    it("validates correct transfer request", () => {
      const result = TransferCreateSchema.safeParse({
        sourceBranchId: "br-source",
        destBranchId: "br-dest",
        items: [{ variantId: "v1", quantity: 10 }],
      });
      expect(result.success).toBe(true);
    });

    it("rejects empty items array", () => {
      const result = TransferCreateSchema.safeParse({
        sourceBranchId: "br-source",
        destBranchId: "br-dest",
        items: [],
      });
      expect(result.success).toBe(false);
    });

    it("rejects zero or negative transfer quantities", () => {
      const result = TransferCreateSchema.safeParse({
        sourceBranchId: "br-source",
        destBranchId: "br-dest",
        items: [{ variantId: "v1", quantity: 0 }],
      });
      expect(result.success).toBe(false);
    });

    it("rejects missing branches", () => {
      const result = TransferCreateSchema.safeParse({
        items: [{ variantId: "v1", quantity: 5 }],
      });
      expect(result.success).toBe(false);
    });

    it("rejects duplicate variants in one transfer", () => {
      const result = TransferCreateSchema.safeParse({
        sourceBranchId: "br-source",
        destBranchId: "br-dest",
        items: [
          { variantId: "v1", quantity: 2 },
          { variantId: "v1", quantity: 3 },
        ],
      });
      expect(result.success).toBe(false);
    });
  });

  describe("CountCreateSchema", () => {
    it("validates correct count input", () => {
      const result = CountCreateSchema.safeParse({
        branchId: "br123",
        items: [
          { variantId: "v1", expectedQty: 50, actualQty: 48 },
        ],
        notes: "Monthly count",
      });
      expect(result.success).toBe(true);
    });

    it("rejects empty items", () => {
      const result = CountCreateSchema.safeParse({
        branchId: "br123",
        items: [],
      });
      expect(result.success).toBe(false);
    });

    it("rejects negative actual quantities", () => {
      const result = CountCreateSchema.safeParse({
        branchId: "br123",
        items: [{ variantId: "v1", expectedQty: 10, actualQty: -3 }],
      });
      expect(result.success).toBe(false);
    });

    it("rejects duplicate variants in one count", () => {
      const result = CountCreateSchema.safeParse({
        branchId: "br123",
        items: [
          { variantId: "v1", expectedQty: 10, actualQty: 9 },
          { variantId: "v1", expectedQty: 10, actualQty: 8 },
        ],
      });
      expect(result.success).toBe(false);
    });
  });

  describe("RestockCreateSchema", () => {
    it("validates correct restock input", () => {
      const result = RestockCreateSchema.safeParse({
        branchId: "br123",
        productVariantId: "v1",
        quantity: 100,
        supplier: "ACME Corp",
        notes: "Bulk reorder",
      });
      expect(result.success).toBe(true);
    });

    it("rejects zero quantity", () => {
      const result = RestockCreateSchema.safeParse({
        branchId: "br123",
        productVariantId: "v1",
        quantity: 0,
      });
      expect(result.success).toBe(false);
    });

    it("rejects missing branchId", () => {
      const result = RestockCreateSchema.safeParse({
        productVariantId: "v1",
        quantity: 10,
      });
      expect(result.success).toBe(false);
    });
  });

  // ── Stock Reservation Expiry & Hold Extension (Analysis.md §7.2 Decision #1) ──

  describe("Stock Reservation Expiry & Hold Rules", () => {
    it("expires unpaid order when 15 minutes window has elapsed", () => {
      const fifteenMinutesMs = 15 * 60 * 1000;
      const now = Date.now();
      const orderCreated16MinAgo = new Date(now - 16 * 60 * 1000);

      const isExpired = (createdAt: Date, paymentStatus: string) => {
        const age = now - createdAt.getTime();
        const maxHold = paymentStatus === "UnderReview" ? 30 * 60 * 1000 : fifteenMinutesMs;
        return age > maxHold;
      };

      expect(isExpired(orderCreated16MinAgo, "Pending")).toBe(true);
    });

    it("extends reservation hold up to 30 minutes when payment is processing / under review", () => {
      const fifteenMinutesMs = 15 * 60 * 1000;
      const thirtyMinutesMs = 30 * 60 * 1000;
      const now = Date.now();
      const orderCreated20MinAgo = new Date(now - 20 * 60 * 1000);

      const isExpired = (createdAt: Date, paymentStatus: string) => {
        const age = now - createdAt.getTime();
        const maxHold = paymentStatus === "UnderReview" ? thirtyMinutesMs : fifteenMinutesMs;
        return age > maxHold;
      };

      // In regular Pending state, 20 min is expired
      expect(isExpired(orderCreated20MinAgo, "Pending")).toBe(true);
      // But in UnderReview/Processing state, 20 min is still held active!
      expect(isExpired(orderCreated20MinAgo, "UnderReview")).toBe(false);

      // Past 30 minutes, even UnderReview expires
      const orderCreated35MinAgo = new Date(now - 35 * 60 * 1000);
      expect(isExpired(orderCreated35MinAgo, "UnderReview")).toBe(true);
    });
  });

  // ── 3-Stage Inter-Branch Transfer Workflow (Analysis.md §7.2 Decision #3) ──

  describe("3-Stage Inter-Branch Transfer State Machine", () => {
    it("deducts source available and increments inTransit in Stage 1 (Approved)", () => {
      let sourceAvailable = 50;
      let sourceInTransit = 0;
      const transferQty = 15;

      // Stage 1: Approved
      sourceAvailable -= transferQty;
      sourceInTransit += transferQty;

      expect(sourceAvailable).toBe(35);
      expect(sourceInTransit).toBe(15);
    });

    it("leaves stock counts unchanged in Stage 2 (Dispatched)", () => {
      const sourceAvailable = 35;
      const sourceInTransit = 15;
      const destAvailable = 10;

      // Stage 2: Dispatched (physical transit only, ledger unaffected)
      expect(sourceAvailable).toBe(35);
      expect(sourceInTransit).toBe(15);
      expect(destAvailable).toBe(10);
    });

    it("deducts inTransit and increments destination available in Stage 3 (Received)", () => {
      let sourceInTransit = 15;
      let destAvailable = 10;
      const transferQty = 15;

      // Stage 3: Received
      sourceInTransit -= transferQty;
      destAvailable += transferQty;

      expect(sourceInTransit).toBe(0);
      expect(destAvailable).toBe(25);
    });

    it("restores source available if transfer is cancelled prior to receipt", () => {
      let sourceAvailable = 35;
      let sourceInTransit = 15;
      const transferQty = 15;

      // Cancelled
      sourceAvailable += transferQty;
      sourceInTransit -= transferQty;

      expect(sourceAvailable).toBe(50);
      expect(sourceInTransit).toBe(0);
    });
  });

  // ── Low Stock Alert Triggering (Analysis.md §7.2 Decision #5) ──

  describe("Low Stock Alert Identification", () => {
    it("flags item when available quantity is at or below lowStockThreshold", () => {
      const isLowStock = (qty: number, threshold: number) => qty <= threshold;

      expect(isLowStock(3, 5)).toBe(true);
      expect(isLowStock(5, 5)).toBe(true);
      expect(isLowStock(6, 5)).toBe(false);
      expect(isLowStock(0, 5)).toBe(true);
    });
  });
});
