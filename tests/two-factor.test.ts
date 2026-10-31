import { afterEach, describe, expect, it } from "vitest";
import {
  createTotpCode,
  createRecoveryCodes,
  decryptTotpSecret,
  encryptTotpSecret,
  hashRecoveryCode,
  verifyTotpCode,
} from "../lib/two-factor";

describe("authenticator-based two-factor security", () => {
  const originalEncryptionKey = process.env.TOTP_ENCRYPTION_KEY;
  const rfcTotpSecret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

  afterEach(() => {
    if (originalEncryptionKey === undefined) delete process.env.TOTP_ENCRYPTION_KEY;
    else process.env.TOTP_ENCRYPTION_KEY = originalEncryptionKey;
  });

  it("generates and verifies RFC 6238 six-digit TOTP codes", () => {
    const code = createTotpCode(rfcTotpSecret, 59_000);
    expect(code).toBe("287082");
    expect(verifyTotpCode(rfcTotpSecret, code, 59_000)).toBe(true);
    expect(verifyTotpCode(rfcTotpSecret, "000000", 59_000)).toBe(false);
    expect(verifyTotpCode(rfcTotpSecret, "28708x", 59_000)).toBe(false);
  });

  it("encrypts authenticator secrets at rest with authenticated encryption", () => {
    process.env.TOTP_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
    const encrypted = encryptTotpSecret(rfcTotpSecret);
    expect(encrypted).not.toContain(rfcTotpSecret);
    expect(decryptTotpSecret(encrypted)).toBe(rfcTotpSecret);
  });

  it("creates unique, single-use recovery-code hashes", () => {
    const codes = createRecoveryCodes();
    expect(codes).toHaveLength(10);
    expect(new Set(codes).size).toBe(10);
    expect(codes.every((code) => /^[A-F0-9]{20}$/.test(code))).toBe(true);
    expect(hashRecoveryCode(codes[0])).toMatch(/^[a-f0-9]{64}$/);
    expect(hashRecoveryCode(codes[0])).toBe(hashRecoveryCode(codes[0].toLowerCase()));
  });
});
