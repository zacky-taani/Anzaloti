import { DISPUTE_WINDOW_HOURS, MIN_PAYOUT_AMOUNT } from "./marketplace";

export function isEligibleForPayoutRelease(
  deliveredAt: Date | null | undefined,
  now = new Date(),
): boolean {
  if (!deliveredAt) return false;
  const releaseAt = deliveredAt.getTime() + DISPUTE_WINDOW_HOURS * 60 * 60 * 1000;
  return now.getTime() >= releaseAt;
}

export function isEligibleForPayoutRequest(amount: number): boolean {
  return Number.isFinite(amount) && amount >= MIN_PAYOUT_AMOUNT;
}
