import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { emailInput, passwordInput, phoneInput } from "@/lib/auth-input";
import { AccountOtpError, issueAccountOtp } from "@/lib/account-otp";
import { UserRole } from "@/types";

const registration = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailInput,
  password: passwordInput,
  phone: phoneInput.optional(),
  role: z.literal(UserRole.Customer).optional(),
});

export async function POST(request: Request) {
  const result = registration.safeParse(await request.json().catch(() => null));
  if (!result.success) {
    return NextResponse.json({ success: false, error: result.error.issues[0].message }, { status: 400 });
  }

  const { name, email, password, phone } = result.data;
  try {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, ...(phone ? [{ phone }] : [])] },
      select: { id: true },
    });
    if (existing) return conflict();

    const user = await prisma.user.create({
      data: {
        name, email, phone, role: UserRole.Customer,
        passwordHash: await bcrypt.hash(password, 12),
        registrationPending: true,
      },
      select: { id: true },
    });

    let response: NextResponse;
    try {
      const delivery = await issueAccountOtp(user.id);
      response = NextResponse.json({ success: true, ...delivery }, { status: 201 });
    } catch (error) {
      const status = error instanceof AccountOtpError ? error.status : 503;
      response = NextResponse.json({
        success: false, verificationPending: true,
        error: "Account created. Email delivery could not be confirmed. Request a new code from the sign-in page.",
      }, { status });
    }
    return response;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") return conflict();
    console.error("[auth] Could not create the customer account.");
    return NextResponse.json({ success: false, error: "Registration is temporarily unavailable." }, { status: 503 });
  }
}

function conflict() {
  return NextResponse.json({ success: false, error: "An account already uses this email or phone." }, { status: 409 });
}
