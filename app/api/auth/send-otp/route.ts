import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { sendOtpEmail } from "@/lib/email";
import {
  isAccountLocked,
  OTP_REQUEST_LIMIT,
  OTP_REQUEST_WINDOW_MS,
  checkIpRateLimit,
} from "@/lib/auth-security";
import { UserRole } from "@/types";

const SendOtpSchema = z.object({
  email: z.string().email("Fadlan geli email sax ah / Please provide a valid email address"),
  name: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const forwardedHeader = request.headers.get("x-forwarded-for");
    const clientIp = forwardedHeader ? forwardedHeader.split(",")[0].trim() : (request.headers.get("x-real-ip") || "127.0.0.1");
    const ipCheck = checkIpRateLimit(clientIp, OTP_REQUEST_LIMIT, OTP_REQUEST_WINDOW_MS);
    if (!ipCheck.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many OTP requests from this IP. Try again in 15 minutes." },
        { status: 429, headers: { "Retry-After": ipCheck.retryAfterSeconds.toString() } }
      );
    }

    const body = await request.json();
    const validation = SendOtpSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email, name } = validation.data;
    const normalizedEmail = email.toLowerCase().trim();

    // Generate secure 6-digit OTP
    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const tokenHash = await bcrypt.hash(otpCode, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes TTL

    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          name: name || normalizedEmail.split("@")[0],
          role: UserRole.Customer,
          isActive: true,
        },
      });
    } else {
      if (!user.isActive) {
        return NextResponse.json(
          { success: false, error: "This account is suspended." },
          { status: 403 }
        );
      }

      if (isAccountLocked(user.lockedUntil)) {
        return NextResponse.json(
          { success: false, error: "Too many failed attempts. Try again in 30 minutes." },
          { status: 423 }
        );
      }
    }

    const recentOtpRequests = await prisma.otpToken.count({
      where: {
        userId: user.id,
        createdAt: { gte: new Date(Date.now() - OTP_REQUEST_WINDOW_MS) },
      },
    });
    if (recentOtpRequests >= OTP_REQUEST_LIMIT) {
      return NextResponse.json(
        { success: false, error: "Too many OTP requests. Try again in 15 minutes." },
        { status: 429 }
      );
    }

    await prisma.otpToken.updateMany({
      where: { userId: user.id, used: false },
      data: { used: true },
    });

    const otp = await prisma.otpToken.create({
      data: { userId: user.id, tokenHash, expiresAt, used: false },
    });

    const emailSent = await sendOtpEmail(normalizedEmail, otpCode);
    if (!emailSent) {
      await prisma.otpToken.update({ where: { id: otp.id }, data: { used: true } });
      return NextResponse.json(
        { success: false, error: "Unable to send the verification email. Please try again later." },
        { status: 503 }
      );
    }

    const isDevFallback =
      process.env.NODE_ENV !== "production" && process.env.LOCAL_EMAIL_FALLBACK === "true";

    return NextResponse.json({
      success: true,
      message: "Koodhka OTP-ga waxaa loo diray email-kaaga / OTP code has been sent to your email.",
      email: normalizedEmail,
      ...(isDevFallback ? { devOtp: otpCode } : {}),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("[Send OTP Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
