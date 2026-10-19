import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { sendOtpEmail } from "@/lib/email";
import { UserRole } from "@/types";

// In-memory OTP store for local development fallback if MongoDB is not reachable
const devOtpStore = new Map<string, { code: string; hash: string; expiresAt: Date }>();
export { devOtpStore };

const SendOtpSchema = z.object({
  email: z.string().email("Fadlan geli email sax ah / Please provide a valid email address"),
  autoCreate: z.boolean().optional().default(true),
  role: z.nativeEnum(UserRole).optional().default(UserRole.Customer),
  name: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = SendOtpSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { email, role, name } = validation.data;
    const normalizedEmail = email.toLowerCase().trim();

    // Generate secure 6-digit OTP
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const tokenHash = await bcrypt.hash(otpCode, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes TTL

    // Store in dev memory map for instant fallback
    devOtpStore.set(normalizedEmail, { code: otpCode, hash: tokenHash, expiresAt });

    try {
      // Attempt saving to MongoDB via Prisma
      let user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email: normalizedEmail,
            name: name || normalizedEmail.split("@")[0],
            role: role || UserRole.Customer,
            isActive: true,
          },
        });
      }

      await prisma.otpToken.updateMany({
        where: { userId: user.id, used: false },
        data: { used: true },
      });

      await prisma.otpToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
          used: false,
        },
      });

      await sendOtpEmail(normalizedEmail, otpCode);
    } catch (dbError) {
      console.warn("[Dev Notice]: MongoDB Atlas not connected. Using local in-memory OTP fallback for UI testing.");
    }

    return NextResponse.json({
      success: true,
      message: "Koodhka OTP-ga waxaa loo diray email-kaaga / OTP code has been sent to your email.",
      email: normalizedEmail,
      devOtp: otpCode, // Displayed on screen for instant easy local testing
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("[Send OTP Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
