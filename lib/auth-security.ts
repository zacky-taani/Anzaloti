export const MAX_FAILED_LOGIN_ATTEMPTS = 3;
export const LOGIN_LOCKOUT_MS = 30 * 60 * 1000;

export function isAccountLocked(lockedUntil: Date | null, now = new Date()): boolean {
  return lockedUntil !== null && lockedUntil.getTime() > now.getTime();
}

export function getLoginLockUntil(
  failedAttempts: number,
  now = new Date()
): Date | null {
  return failedAttempts >= MAX_FAILED_LOGIN_ATTEMPTS
    ? new Date(now.getTime() + LOGIN_LOCKOUT_MS)
    : null;
}
