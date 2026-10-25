import { afterEach, describe, expect, it } from "vitest";
import { decryptPayoutAccount, encryptPayoutAccount, PayoutEncryptionConfigError } from "../lib/payout-encryption";

const originalKey = process.env.PAYOUT_ACCOUNT_ENCRYPTION_KEY;

afterEach(() => {
  if (originalKey === undefined) delete process.env.PAYOUT_ACCOUNT_ENCRYPTION_KEY;
  else process.env.PAYOUT_ACCOUNT_ENCRYPTION_KEY = originalKey;
});

describe("payout account encryption", () => {
  it("encrypts accounts with authenticated AES-GCM and decrypts them", () => {
    process.env.PAYOUT_ACCOUNT_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
    const encrypted = encryptPayoutAccount("+252 61 1234567");
    expect(encrypted).not.toContain("+252 61 1234567");
    expect(decryptPayoutAccount(encrypted)).toBe("+252 61 1234567");
  });

  it("rejects ciphertext tampering", () => {
    process.env.PAYOUT_ACCOUNT_ENCRYPTION_KEY = Buffer.alloc(32, 8).toString("base64");
    const encrypted = encryptPayoutAccount("0611234567");
    expect(() => decryptPayoutAccount(`${encrypted.slice(0, -2)}AA`)).toThrow();
  });

  it("requires a dedicated valid encryption key", () => {
    delete process.env.PAYOUT_ACCOUNT_ENCRYPTION_KEY;
    expect(() => encryptPayoutAccount("0611234567")).toThrow(PayoutEncryptionConfigError);
    process.env.PAYOUT_ACCOUNT_ENCRYPTION_KEY = Buffer.from("short").toString("base64");
    expect(() => encryptPayoutAccount("0611234567")).toThrow(PayoutEncryptionConfigError);
  });
});
