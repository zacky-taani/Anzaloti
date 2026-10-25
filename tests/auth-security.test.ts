import { describe, expect, it } from "vitest";
import {
  getLoginLockUntil,
  isAccountLocked,
  LOGIN_LOCKOUT_MS,
  MAX_FAILED_LOGIN_ATTEMPTS,
} from "../lib/auth-security";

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
});
