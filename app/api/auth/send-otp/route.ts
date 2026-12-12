import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { AccountOtpError, issueAccountOtp } from "@/lib/account-otp";
import { emailInput } from "@/lib/auth-input";
import { checkIpRateLimit, OTP_REQUEST_LIMIT, OTP_REQUEST_WINDOW_MS } from "@/lib/auth-security";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = emailInput.safeParse(body?.email);
  if (!parsed.success) return NextResponse.json({ success: false, error: "Enter a valid email address." }, { status: 400 });

  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  const rate = checkIpRateLimit(ip, OTP_REQUEST_LIMIT, OTP_REQUEST_WINDOW_MS);
  if (!rate.allowed) return failure(new AccountOtpError("Too many requests. Try again later.", 429, rate.retryAfterSeconds));

  try {
    const user = await prisma.user.findUnique({ where: { email: parsed.data }, select: { id: true } });
    if (!user) return failure(new AccountOtpError("No account found for this email. Create an account first.", 404));
    const delivery = await issueAccountOtp(user.id, body?.purpose === "password-reset" ? "password-reset" : "login");
    return NextResponse.json({ success: true, ...delivery });
  } catch (error) {
    if (error instanceof AccountOtpError) return failure(error);
    console.error("[auth] Verification email request failed.");
    return failure(new AccountOtpError("Verification is temporarily unavailable.", 503));
  }
}

function failure(error: AccountOtpError) {
  return NextResponse.json({ success: false, error: error.message, retryAfter: error.retryAfter }, {
    status: error.status,
    headers: error.retryAfter ? { "Retry-After": String(error.retryAfter) } : undefined,
  });
}
