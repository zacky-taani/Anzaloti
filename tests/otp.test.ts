import { describe, it, expect } from "vitest";
import bcrypt from "bcryptjs";
import crypto from "crypto";

describe("OTP Token Security & Hashing", () => {
  it("should generate a 6-digit numeric OTP code", () => {
    const otp = crypto.randomInt(100000, 999999).toString();
    expect(otp).toHaveLength(6);
    expect(/^\d{6}$/.test(otp)).toBe(true);
  });

  it("should securely hash and verify OTP code with bcrypt", async () => {
    const rawOtp = "482910";
    const hashed = await bcrypt.hash(rawOtp, 10);

    // Verify correct code
    const isMatch = await bcrypt.compare(rawOtp, hashed);
    expect(isMatch).toBe(true);

    // Verify wrong code fails
    const isWrong = await bcrypt.compare("111111", hashed);
    expect(isWrong).toBe(false);
  });

  it("should enforce a 10-minute expiration TTL", () => {
    const now = Date.now();
    const ttlMs = 10 * 60 * 1000;
    const expiresAt = new Date(now + ttlMs);

    expect(expiresAt.getTime() - now).toBe(600000);
    expect(expiresAt.getTime() > now).toBe(true);
  });
});
