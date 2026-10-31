import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { UserRole } from "@/types";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";
import {
  createTotpSecret,
  createRecoveryCodes,
  decryptTotpSecret,
  encryptTotpSecret,
  hashRecoveryCode,
  TwoFactorEncryptionConfigError,
  verifyTotpCode,
} from "@/lib/two-factor";

const RequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start") }).strict(),
  z.object({ action: z.literal("verify"), code: z.string().regex(/^\d{6}$/) }).strict(),
]);

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }
  if (session.user.role !== UserRole.SystemAdmin && session.user.role !== UserRole.SystemStaff) {
    return NextResponse.json({ success: false, error: "Platform staff account required." }, { status: 403 });
  }
  if (session.user.twoFactorVerified) {
    return NextResponse.json({ success: false, error: "Two-factor authentication is already configured." }, { status: 409 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid request body." }, { status: 400 });
  }
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, role: true, isActive: true, twoFactorEnabled: true, twoFactorSecret: true },
    });
    if (!user?.isActive || ![UserRole.SystemAdmin, UserRole.SystemStaff].includes(user.role as UserRole)) {
      return NextResponse.json({ success: false, error: "Platform staff account not found." }, { status: 404 });
    }
    if (user.twoFactorEnabled) {
      return NextResponse.json({ success: false, error: "Two-factor authentication is already enabled." }, { status: 409 });
    }

    if (parsed.data.action === "start") {
      const secret = user.twoFactorSecret
        ? decryptTotpSecret(user.twoFactorSecret)
        : createTotpSecret();
      if (!user.twoFactorSecret) {
        await prisma.user.update({
          where: { id: session.user.id },
          data: { twoFactorSecret: encryptTotpSecret(secret) },
        });
      }
      const label = encodeURIComponent(`Anzaloti:${user.email}`);
      const issuer = encodeURIComponent("Anzaloti");
      return NextResponse.json({
        success: true,
        secret,
        otpauthUrl: `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`,
      });
    }

    if (!user.twoFactorSecret) {
      return NextResponse.json({ success: false, error: "Start authenticator setup before verifying a code." }, { status: 409 });
    }
    if (!verifyTotpCode(decryptTotpSecret(user.twoFactorSecret), parsed.data.code)) {
      return NextResponse.json({ success: false, error: "The authenticator code is invalid or expired." }, { status: 400 });
    }

    const recoveryCodes = createRecoveryCodes();
    const recoveryCodeHashes = recoveryCodes.map(hashRecoveryCode);
    const enabled = await prisma.user.updateMany({
      where: {
        id: session.user.id,
        twoFactorEnabled: false,
        twoFactorSecret: user.twoFactorSecret,
      },
      data: {
        twoFactorEnabled: true,
        twoFactorRecoveryCodes: recoveryCodeHashes,
      },
    });
    if (enabled.count !== 1) {
      return NextResponse.json({ success: false, error: "Authenticator setup changed. Start setup again." }, { status: 409 });
    }
    await recordAuditEvent({
      actorId: session.user.id,
      actorRole: session.user.role,
      action: "platform.totp.enabled",
      entityType: "User",
      entityId: session.user.id,
    });
    return NextResponse.json({
      success: true,
      message: "Authenticator app enabled. Save these one-time recovery codes before signing in again.",
      recoveryCodes,
    });
  } catch (error) {
    if (error instanceof TwoFactorEncryptionConfigError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 503 });
    }
    if (error instanceof AuditLogError) {
      console.error("[Two-Factor Audit Error]:", error.cause);
      return NextResponse.json({
        success: false,
        error: "Authenticator setup was applied, but its audit event was not recorded. Contact an administrator.",
      }, { status: 503 });
    }
    console.error("[Two-Factor Setup Error]:", error);
    return NextResponse.json({ success: false, error: "Unable to update authenticator settings." }, { status: 500 });
  }
}
