import { createHmac, timingSafeEqual } from "node:crypto";

export const TRUSTED_DEVICE_COOKIE = "anzaloti-trusted-device";
export const TRUSTED_DEVICE_SECONDS = 30 * 24 * 60 * 60;

type DeviceAccount = { id: string; passwordChangedAt: Date | null };

export function authCookieValue(header: unknown, name: string) {
  return typeof header === "string"
    ? header.split(";").map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(name + "="))?.slice(name.length + 1)
    : undefined;
}

export function trustedDeviceValue(user: DeviceAccount, expires: number) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) return undefined;
  const signature = createHmac("sha256", secret)
    .update(`trusted-device:${user.id}:${user.passwordChangedAt?.getTime() ?? 0}:${expires}`)
    .digest("hex");
  return `${expires}.${signature}`;
}

export function isTrustedDevice(user: DeviceAccount, cookie: string | undefined, now = Date.now()) {
  if (!cookie || !/^\d{13}\.[0-9a-f]{64}$/.test(cookie)) return false;
  const expires = Number(cookie.split(".")[0]);
  if (expires <= now) return false;
  const expected = trustedDeviceValue(user, expires);
  return !!expected && timingSafeEqual(Buffer.from(expected), Buffer.from(cookie));
}
