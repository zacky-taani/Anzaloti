export const MAX_FAILED_LOGIN_ATTEMPTS = 3;
export const LOGIN_LOCKOUT_MS = 30 * 60 * 1000;
export const SESSION_MAX_AGE_SECONDS = 30 * 60;
export const OTP_REQUEST_LIMIT = 5;
export const OTP_REQUEST_WINDOW_MS = 15 * 60 * 1000;

export function requiresPlatformTwoFactor(role: string): boolean {
  return role === "SystemAdmin" || role === "SystemStaff";
}

export function canAccessWithTwoFactor(
  role: string,
  twoFactorVerified: boolean | undefined,
  allowSetup = false,
): boolean {
  return !requiresPlatformTwoFactor(role) || allowSetup || twoFactorVerified === true;
}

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

const ipRequestHistory = new Map<string, number[]>();

export function checkIpRateLimit(
  ip: string,
  limit = 5,
  windowMs = OTP_REQUEST_WINDOW_MS,
  now = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  if (!ip) return { allowed: true, retryAfterSeconds: 0 };
  const history = ipRequestHistory.get(ip) || [];
  const validTimestamps = history.filter((t) => now - t < windowMs);

  if (validTimestamps.length >= limit) {
    const oldest = validTimestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  validTimestamps.push(now);
  ipRequestHistory.set(ip, validTimestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetIpRateLimit(ip: string): void {
  ipRequestHistory.delete(ip);
}

