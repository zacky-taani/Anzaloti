import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const ENCRYPTION_VERSION = "v1";
const TOTP_PERIOD_SECONDS = 30;

export class TwoFactorEncryptionConfigError extends Error {}

function getEncryptionKey(): Buffer {
  const encodedKey = process.env.TOTP_ENCRYPTION_KEY;
  if (!encodedKey) {
    throw new TwoFactorEncryptionConfigError("Authenticator secret encryption is not configured.");
  }
  const key = Buffer.from(encodedKey, "base64");
  if (key.length !== 32) {
    throw new TwoFactorEncryptionConfigError("Authenticator secret encryption key must be a base64-encoded 32-byte key.");
  }
  return key;
}

function encodeBase32(value: Buffer): string {
  let bits = 0;
  let accumulator = 0;
  let encoded = "";
  for (const byte of value) {
    accumulator = (accumulator << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      encoded += BASE32_ALPHABET[(accumulator >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) encoded += BASE32_ALPHABET[(accumulator << (5 - bits)) & 31];
  return encoded;
}

function decodeBase32(value: string): Buffer {
  let bits = 0;
  let accumulator = 0;
  const decoded: number[] = [];
  for (const character of value.replace(/=+$/, "").toUpperCase()) {
    const digit = BASE32_ALPHABET.indexOf(character);
    if (digit < 0) throw new Error("Invalid authenticator secret.");
    accumulator = (accumulator << 5) | digit;
    bits += 5;
    if (bits >= 8) {
      decoded.push((accumulator >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(decoded);
}

export function createTotpSecret(): string {
  return encodeBase32(randomBytes(20));
}

export function createRecoveryCodes(count = 10): string[] {
  return Array.from({ length: count }, () => randomBytes(10).toString("hex").toUpperCase());
}

export function hashRecoveryCode(code: string): string {
  return createHash("sha256").update(code.toUpperCase()).digest("hex");
}

export function createTotpCode(secret: string, timestamp = Date.now()): string {
  const counter = Math.floor(timestamp / 1000 / TOTP_PERIOD_SECONDS);
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", decodeBase32(secret)).update(message).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = digest.readUInt32BE(offset) & 0x7fffffff;
  return String(binary % 1_000_000).padStart(6, "0");
}

export function verifyTotpCode(secret: string, code: string, timestamp = Date.now()): boolean {
  if (!/^\d{6}$/.test(code)) return false;
  const input = Buffer.from(code);
  for (const step of [-1, 0, 1]) {
    const expected = Buffer.from(createTotpCode(secret, timestamp + step * TOTP_PERIOD_SECONDS * 1000));
    if (timingSafeEqual(input, expected)) return true;
  }
  return false;
}

export function encryptTotpSecret(secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return [ENCRYPTION_VERSION, iv.toString("base64"), cipher.getAuthTag().toString("base64"), encrypted.toString("base64")].join(":");
}

export function decryptTotpSecret(value: string): string {
  const [version, ivValue, tagValue, encryptedValue] = value.split(":");
  if (version !== ENCRYPTION_VERSION || !ivValue || !tagValue || !encryptedValue) {
    throw new Error("Stored authenticator secret has an unsupported encryption format.");
  }
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(ivValue, "base64"));
  decipher.setAuthTag(Buffer.from(tagValue, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedValue, "base64")),
    decipher.final(),
  ]).toString("utf8");
}
