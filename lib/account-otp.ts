import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import prisma from "./prisma";
import { sendOtpEmail } from "./email";
import { isAccountLocked, OTP_REQUEST_LIMIT, OTP_REQUEST_WINDOW_MS } from "./auth-security";
import { maskEmail } from "./auth-input";

const RESEND_COOLDOWN_SECONDS = 60;
const EXPIRATION_SECONDS = 600;

export class AccountOtpError extends Error {
  constructor(message: string, readonly status: number, readonly retryAfter?: number) {
    super(message);
  }
}

export async function issueAccountOtp(userId: string, requestPurpose: "login" | "password-reset" = "login") {
  const code = randomInt(100000, 1000000).toString();
  const tokenHash = await bcrypt.hash(code, 10);
  const now = Date.now();
  const expiresAt = new Date(now + EXPIRATION_SECONDS * 1000);
  const issued = await prisma.$transaction(async (tx) => {
    // Serialize issuance and invalidation for this account on the replica set.
    const user = await tx.user.update({
      where: { id: userId },
      data: { updatedAt: new Date(now) },
      select: { email: true, isActive: true, lockedUntil: true, registrationPending: true },
    });
    if (!user.isActive) throw new AccountOtpError("This account is suspended.", 403);
    if (isAccountLocked(user.lockedUntil)) throw new AccountOtpError("Try again after the account lockout ends.", 423);
    if (user.registrationPending && requestPurpose === "password-reset") {
      throw new AccountOtpError("Verify the account before resetting its password.", 403);
    }
    const purpose: "login" | "registration" | "password-reset" = user.registrationPending ? "registration" : requestPurpose;
    const requests = await tx.otpToken.findMany({
      where: { userId, createdAt: { gte: new Date(now - OTP_REQUEST_WINDOW_MS) } },
      orderBy: { createdAt: "desc" },
      take: OTP_REQUEST_LIMIT,
      select: { createdAt: true },
    });
    const last = requests[0];
    const retry = last
      ? Math.ceil((last.createdAt.getTime() + RESEND_COOLDOWN_SECONDS * 1000 - now) / 1000)
      : 0;
    if (retry > 0) throw new AccountOtpError("Please wait before requesting another code.", 429, retry);
    if (requests.length >= OTP_REQUEST_LIMIT) {
      const remaining = Math.ceil((requests[requests.length - 1].createdAt.getTime() + OTP_REQUEST_WINDOW_MS - now) / 1000);
      throw new AccountOtpError("Too many requests. Try again later.", 429, Math.max(1, remaining));
    }
    await tx.otpToken.updateMany({ where: { userId, used: false }, data: { used: true } });
    const { id } = await tx.otpToken.create({
      data: { userId, tokenHash, expiresAt, purpose },
      select: { id: true },
    });
    return { id, purpose, email: user.email };
  });

  if (!(await sendOtpEmail(issued.email, code, issued.purpose))) {
    await prisma.otpToken.updateMany({ where: { id: issued.id, used: false }, data: { used: true } });
    throw new AccountOtpError("Unable to send the verification email. Please try again later.", 503);
  }
  await prisma.otpToken.update({ where: { id: issued.id }, data: { deliveredAt: new Date() } });

  return {
    destination: maskEmail(issued.email),
    expiresIn: EXPIRATION_SECONDS,
    retryAfter: RESEND_COOLDOWN_SECONDS,
  };
}
