import { describe, expect, it, vi } from "vitest";
import { isTrustedDevice, trustedDeviceValue } from "../lib/auth-device";
import {
  getLoginLockUntil,
  isAccountLocked,
  LOGIN_LOCKOUT_MS,
  MAX_FAILED_LOGIN_ATTEMPTS,
  OTP_REQUEST_LIMIT,
  OTP_REQUEST_WINDOW_MS,
  SESSION_MAX_AGE_SECONDS,
  canAccessWithTwoFactor,
  checkIpRateLimit,
  resetIpRateLimit,
} from "../lib/auth-security";
import { UserRole } from "../types";

describe("authentication lockout policy", () => {
  const now = new Date("2025-01-01T12:00:00.000Z");

  it("locks the account after three failed attempts for 30 minutes", () => {
    expect(MAX_FAILED_LOGIN_ATTEMPTS).toBe(3);
    expect(getLoginLockUntil(2, now)).toBeNull();
    expect(getLoginLockUntil(3, now)).toEqual(new Date(now.getTime() + LOGIN_LOCKOUT_MS));
  });

  it("only treats future lock expiry as locked", () => {
    expect(isAccountLocked(new Date(now.getTime() + 1), now)).toBe(true);
    expect(isAccountLocked(now, now)).toBe(false);
    expect(isAccountLocked(null, now)).toBe(false);
  });

  it("enforces the configured session age and OTP request window", () => {
    expect(SESSION_MAX_AGE_SECONDS).toBe(30 * 60);
    expect(OTP_REQUEST_LIMIT).toBe(5);
    expect(OTP_REQUEST_WINDOW_MS).toBe(15 * 60 * 1000);
  });

  it("requires verified two-factor authentication for platform staff only", () => {
    expect(canAccessWithTwoFactor(UserRole.SystemAdmin, false)).toBe(false);
    expect(canAccessWithTwoFactor(UserRole.SystemStaff, undefined)).toBe(false);
    expect(canAccessWithTwoFactor(UserRole.SystemStaff, true)).toBe(true);
    expect(canAccessWithTwoFactor(UserRole.SystemStaff, false, true)).toBe(true);
    expect(canAccessWithTwoFactor(UserRole.Customer, false)).toBe(true);
  });

  it("enforces sliding-window IP rate limiting against concurrent/IP abuse", () => {
    const testIp = "192.168.1.100";
    resetIpRateLimit(testIp);

    const baseTime = 1000000;
    // 5 attempts allowed within limit
    for (let i = 0; i < 5; i++) {
      const result = checkIpRateLimit(testIp, 5, 15 * 60 * 1000, baseTime + i * 1000);
      expect(result.allowed).toBe(true);
    }

    // 6th attempt rejected
    const blockedResult = checkIpRateLimit(testIp, 5, 15 * 60 * 1000, baseTime + 6000);
    expect(blockedResult.allowed).toBe(false);
    expect(blockedResult.retryAfterSeconds).toBeGreaterThan(0);

    // After window expires (15 minutes = 900,000ms), allowed again
    const windowExpiredResult = checkIpRateLimit(testIp, 5, 15 * 60 * 1000, baseTime + 900000 + 1000);
    expect(windowExpiredResult.allowed).toBe(true);

    resetIpRateLimit(testIp);
  });
});

it("requires email verification when device trust is absent, expired or belongs to another account", () => {
  const now = Date.now();
  const user = { id: "test-user", passwordChangedAt: null };
  vi.stubEnv("NEXTAUTH_SECRET", "test-only-device-signing-secret");
  try {
    const cookie = trustedDeviceValue(user, now + 1000);
    expect(isTrustedDevice(user, undefined, now)).toBe(false);
    expect(isTrustedDevice(user, cookie, now)).toBe(true);
    expect(isTrustedDevice(user, cookie, now + 1000)).toBe(false);
    expect(isTrustedDevice({ ...user, id: "other-user" }, cookie, now)).toBe(false);
    expect(isTrustedDevice({ ...user, passwordChangedAt: new Date(now) }, cookie, now)).toBe(false);
  } finally {
    vi.unstubAllEnvs();
  }
});
