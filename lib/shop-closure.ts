export const SHOP_CLOSURE_PAYOUT_HOLD_DAYS = 30;

export function createShopClosurePayoutHoldUntil(closedAt: Date): Date {
  return new Date(closedAt.getTime() + SHOP_CLOSURE_PAYOUT_HOLD_DAYS * 24 * 60 * 60 * 1000);
}

export function isShopPayoutHoldActive(
  status: string,
  payoutHoldUntil: Date | null,
  now = new Date(),
): boolean {
  return status === "Closed" && payoutHoldUntil !== null && payoutHoldUntil > now;
}
