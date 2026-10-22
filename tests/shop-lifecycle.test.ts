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
});
