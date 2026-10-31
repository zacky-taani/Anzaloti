import { describe, expect, it } from "vitest";
import {
  createShopClosurePayoutHoldUntil,
  isShopPayoutHoldActive,
  SHOP_CLOSURE_PAYOUT_HOLD_DAYS,
} from "../lib/shop-closure";

describe("administrative shop closure payout hold", () => {
  const closedAt = new Date("2026-10-25T12:00:00.000Z");

  it("holds payout settlement for the documented maximum of 30 days", () => {
    expect(SHOP_CLOSURE_PAYOUT_HOLD_DAYS).toBe(30);
    expect(createShopClosurePayoutHoldUntil(closedAt)).toEqual(
      new Date("2026-11-24T12:00:00.000Z"),
    );
  });

  it("only treats closed shops as held until the hold expiry", () => {
    const holdUntil = createShopClosurePayoutHoldUntil(closedAt);
    expect(isShopPayoutHoldActive("Closed", holdUntil, closedAt)).toBe(true);
    expect(isShopPayoutHoldActive("Approved", holdUntil, closedAt)).toBe(false);
    expect(isShopPayoutHoldActive("Closed", holdUntil, holdUntil)).toBe(false);
    expect(isShopPayoutHoldActive("Closed", null, closedAt)).toBe(false);
  });
});
