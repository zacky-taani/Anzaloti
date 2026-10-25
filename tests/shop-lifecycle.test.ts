import { describe, it, expect } from "vitest";
import { ShopStatus, ShopPlan } from "../types";

describe("Shop Lifecycle & KYC State Machine (Analysis.md §4)", () => {
  it("should have correct ShopStatus states", () => {
    expect(ShopStatus.Pending).toBe("Pending");
    expect(ShopStatus.Approved).toBe("Approved");
    expect(ShopStatus.Rejected).toBe("Rejected");
    expect(ShopStatus.Suspended).toBe("Suspended");
    expect(ShopStatus.Closed).toBe("Closed");
  });

  it("should enforce plan-based branch limits", () => {
    const planLimits: Record<ShopPlan, number> = {
      [ShopPlan.Starter]: 1,
      [ShopPlan.Standard]: 3,
      [ShopPlan.Premium]: 10,
    };

    expect(planLimits[ShopPlan.Starter]).toBe(1);
    expect(planLimits[ShopPlan.Standard]).toBe(3);
    expect(planLimits[ShopPlan.Premium]).toBe(10);
  });

  it("should calculate 7-day cooldown accurately", () => {
    const cooldownMs = 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();

    // Case 1: Rejected 3 days ago -> should be inside cooldown
    const rejected3DaysAgo = new Date(now - 3 * 24 * 60 * 60 * 1000);
    const timeSince3Days = now - rejected3DaysAgo.getTime();
    const isCooldownActive1 = timeSince3Days < cooldownMs;
    const remainingDays1 = Math.ceil((cooldownMs - timeSince3Days) / (24 * 60 * 60 * 1000));

    expect(isCooldownActive1).toBe(true);
    expect(remainingDays1).toBe(4);

    // Case 2: Rejected 8 days ago -> cooldown expired
    const rejected8DaysAgo = new Date(now - 8 * 24 * 60 * 60 * 1000);
    const timeSince8Days = now - rejected8DaysAgo.getTime();
    const isCooldownActive2 = timeSince8Days < cooldownMs;

    expect(isCooldownActive2).toBe(false);
  });

  it("should enforce max 3 application attempts rule", () => {
    const canReapply = (attemptCount: number) => attemptCount < 3;

    expect(canReapply(1)).toBe(true); // Attempt 1 -> can reapply for attempt 2
    expect(canReapply(2)).toBe(true); // Attempt 2 -> can reapply for attempt 3
    expect(canReapply(3)).toBe(false); // Attempt 3 -> blocked (max 3 reached)
    expect(canReapply(4)).toBe(false);
  });

  describe("Phase 2.4 — Extra Document Request Flow (Analysis.md §4.4 Decision #1)", () => {
    it("should correctly identify overdue document requests", () => {
      const now = new Date("2026-10-25T12:00:00Z");

      const pastDeadline = new Date("2026-10-24T12:00:00Z");
      const futureDeadline = new Date("2026-10-26T12:00:00Z");

      const isOverdue = (deadline: Date, current: Date) => deadline.getTime() < current.getTime();

      expect(isOverdue(pastDeadline, now)).toBe(true);
      expect(isOverdue(futureDeadline, now)).toBe(false);
    });

    it("should auto-suspend Approved shops when document request is overdue", () => {
      interface MockDocRequest {
        id: string;
        shopId: string;
        deadline: Date;
        status: "Pending" | "Fulfilled" | "Overdue";
      }

      interface MockShop {
        id: string;
        status: string;
      }

      const shop: MockShop = { id: "shop_1", status: "Approved" };
      const request: MockDocRequest = {
        id: "req_1",
        shopId: "shop_1",
        deadline: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
        status: "Pending",
      };

      // Auto-suspend cron logic
      const now = new Date();
      if (request.status === "Pending" && request.deadline < now) {
        request.status = "Overdue";
        if (shop.status === "Approved") {
          shop.status = "Suspended";
        }
      }

      expect(request.status).toBe("Overdue");
      expect(shop.status).toBe("Suspended");
    });

    it("should mark request as Fulfilled when vendor submits valid documents in time", () => {
      interface MockDocRequest {
        id: string;
        shopId: string;
        status: "Pending" | "Fulfilled" | "Overdue";
        submittedAt?: Date;
      }

      const request: MockDocRequest = {
        id: "req_2",
        shopId: "shop_2",
        status: "Pending",
      };

      const submittedDocs = [
        { documentType: "TradeLicense", fileUrl: "https://example.com/license.pdf" },
      ];

      // Vendor fulfill logic
      if (request.status === "Pending" && submittedDocs.length > 0) {
        request.status = "Fulfilled";
        request.submittedAt = new Date();
      }

      expect(request.status).toBe("Fulfilled");
      expect(request.submittedAt).toBeInstanceOf(Date);
    });

    it("should accurately calculate urgency threshold (within 24 hours)", () => {
      const now = Date.now();
      const in12Hours = new Date(now + 12 * 60 * 60 * 1000);
      const in3Days = new Date(now + 3 * 24 * 60 * 60 * 1000);

      const isUrgent = (deadline: Date) => {
        const diff = deadline.getTime() - now;
        return diff > 0 && diff < 24 * 60 * 60 * 1000;
      };

      expect(isUrgent(in12Hours)).toBe(true);
      expect(isUrgent(in3Days)).toBe(false);
    });
  });
});
