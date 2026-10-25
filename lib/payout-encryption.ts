import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const CIPHER_VERSION = "v1";

export class PayoutEncryptionConfigError extends Error {}

function getEncryptionKey(): Buffer {
  const encodedKey = process.env.PAYOUT_ACCOUNT_ENCRYPTION_KEY;
  if (!encodedKey) {
    throw new PayoutEncryptionConfigError("Payout account encryption is not configured.");
  }
  const key = Buffer.from(encodedKey, "base64");
  if (key.length !== 32) {
    throw new PayoutEncryptionConfigError("Payout account encryption key must be a base64-encoded 32-byte key.");
  }
  return key;
}

export function encryptPayoutAccount(account: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(account, "utf8"), cipher.final()]);
  return [CIPHER_VERSION, iv.toString("base64"), cipher.getAuthTag().toString("base64"), encrypted.toString("base64")].join(":");
}

export function decryptPayoutAccount(value: string): string {
  const [version, ivValue, tagValue, encryptedValue] = value.split(":");
  if (version !== CIPHER_VERSION || !ivValue || !tagValue || !encryptedValue) {
    throw new Error("Stored payout account has an unsupported encryption format.");
  }
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(ivValue, "base64"));
  decipher.setAuthTag(Buffer.from(tagValue, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedValue, "base64")),
    decipher.final(),
  ]).toString("utf8");
}
