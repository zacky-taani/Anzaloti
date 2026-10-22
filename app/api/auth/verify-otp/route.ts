import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getRoleRedirectUrl } from "@/lib/rbac";
import { UserRole } from "@/types";
import { devOtpStore } from "@/lib/dev-store";

const VerifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, "Koodhka OTP waa inuu ahaadaa 6 god / OTP must be exactly 6 digits"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = VerifyOtpSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { email, otp } = validation.data;
    const normalizedEmail = email.toLowerCase().trim();

    try {
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (user) {
        const otpRecord = await prisma.otpToken.findFirst({
          where: {
            userId: user.id,
            used: false,
            expiresAt: { gt: new Date() },
          },
          orderBy: { createdAt: "desc" },
        });
        if (otpRecord) {
          console.info('[OTP] Found record', { id: otpRecord.id, expiresAt: otpRecord.expiresAt.toISOString() });
        } else {
          console.info('[OTP] No valid record found for user', { userId: user.id });
        }

        if (otpRecord) {
          const isValid = await bcrypt.compare(otp.trim(), otpRecord.tokenHash);
          if (isValid) {
            await prisma.otpToken.update({
              where: { id: otpRecord.id },
              data: { used: true },
            });

            return NextResponse.json({
              success: true,
              message: "Xaqiijintu waa lagu guulaystay / Verification successful",
              redirectUrl: getRoleRedirectUrl(user.role as UserRole),
              user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
              },
            });
          }
        }
      }
    } catch {
      console.warn("[Dev Notice]: Verifying via local in-memory fallback.");
    }

    // In-memory dev fallback verification
    const devRecord = devOtpStore.get(normalizedEmail);
    if (devRecord) {
      const isValid = devRecord.code === otp.trim() || (await bcrypt.compare(otp.trim(), devRecord.hash));
      if (isValid) {
        devOtpStore.delete(normalizedEmail);
        return NextResponse.json({
          success: true,
          message: "Xaqiijintu waa lagu guulaystay / Verification successful",
          redirectUrl: "/",
          user: {
            id: "dev-user-id",
            email: normalizedEmail,
            name: normalizedEmail.split("@")[0],
            role: UserRole.Customer,
          },
        });
      }
    }

    return NextResponse.json(
      { success: false, error: "Koodhka OTP-gu waa khalad ama wuu dhacay / Invalid or expired OTP code" },
      { status: 400 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("[Verify OTP Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
