import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { passwordInput, phoneInput } from "./auth-input";
import { AccountOtpError, issueAccountOtp } from "./account-otp";
import prisma from "./prisma";
import { UserRole } from "../types";
import { getLoginLockUntil, isAccountLocked, SESSION_MAX_AGE_SECONDS } from "./auth-security";
import { decryptTotpSecret, hashRecoveryCode, verifyTotpCode } from "./two-factor";
import { authCookieValue, isTrustedDevice, trustedDeviceValue, TRUSTED_DEVICE_COOKIE, TRUSTED_DEVICE_SECONDS } from "./auth-device";
import { recordAuditEvent } from "./audit-log";
import { sendLoginLockAlert } from "./email";

if (process.env.NODE_ENV === "production" && !process.env.NEXTAUTH_SECRET) {
  throw new Error("NEXTAUTH_SECRET must be configured in production.");
}

class AuthFailure extends Error {}

function safeAuthorize<TArgs extends unknown[], TResult>(authorize: (...args: TArgs) => Promise<TResult>) {
  return async (...args: TArgs) => {
    try {
      return await authorize(...args);
    } catch (error) {
      if (error instanceof AuthFailure) throw error;
      console.error("[auth] Sign-in could not be completed.");
      throw new Error("Authentication is temporarily unavailable.");
    }
  };
}

async function findLoginUser(identifier: string) {
  const email = identifier.trim().toLowerCase();
  const phone = phoneInput.safeParse(identifier);
  return prisma.user.findFirst({ where: { OR: [{ email }, ...(phone.success ? [{ phone: phone.data }] : [])] } });
}

async function recordFailedAttempt(user: { id: string; email: string; lockedUntil: Date | null }, now: Date) {
  const expired = !!user.lockedUntil && !isAccountLocked(user.lockedUntil, now);
  if (expired) {
    await prisma.user.updateMany({
      where: { id: user.id, lockedUntil: user.lockedUntil },
      data: { lockedUntil: null, failedLoginAttempts: 0 },
    });
  }
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { failedLoginAttempts: { increment: 1 } },
    select: { failedLoginAttempts: true },
  });
  const lockedUntil = getLoginLockUntil(updated.failedLoginAttempts, now);
  if (!lockedUntil) return;
  const locked = await prisma.user.updateMany({
    where: { id: user.id, OR: [{ lockedUntil: null }, { lockedUntil: { isSet: false } }, { lockedUntil: { lte: now } }] },
    data: { lockedUntil },
  });
  if (locked.count === 1) await sendLoginLockAlert(user.email);
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email or Phone and Password",
      credentials: {
        email: { label: "Email or Phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      authorize: safeAuthorize(async (credentials, request) => {
        if (!credentials?.email || !credentials?.password) {
          throw new AuthFailure("Fadlan geli email-kaaga/magacaaga iyo password-kaaga / Please provide email/username and password.");
        }

        const user = await findLoginUser(credentials.email);
        if (!user) throw new AuthFailure("Invalid credentials.");

        if (!user.isActive) {
          throw new AuthFailure("Akoonkaagu waa xiran yahay / Your account has been suspended.");
        }

        const now = new Date();
        if (isAccountLocked(user.lockedUntil, now)) {
          throw new AuthFailure("Too many failed attempts. Try again in 30 minutes.");
        }

        if (!user.passwordHash) {
          throw new AuthFailure("Akoonkani ma laha password. Fadlan ku gal koodhka OTP-ga / This account has no password set. Please log in with OTP.");
        }

        const isValid = Buffer.byteLength(credentials.password) <= 72 && await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isValid) {
          await recordFailedAttempt(user, now);
          throw new AuthFailure("Password-ku waa khalad / Incorrect password.");
        }

        const device = authCookieValue(request.headers?.cookie, TRUSTED_DEVICE_COOKIE);
        if (user.registrationPending || user.twoFactorEnabled || user.role === UserRole.SystemAdmin || user.role === UserRole.SystemStaff ||
          !isTrustedDevice(user, device)) {
          try {
            await issueAccountOtp(user.id);
          } catch (error) {
            const sentCode = error instanceof AccountOtpError && error.status === 429
              ? await prisma.otpToken.findFirst({
                  where: {
                    userId: user.id, used: false, expiresAt: { gt: new Date() },
                    deliveredAt: { not: null, isSet: true },
                    purpose: user.registrationPending ? "registration" : "login",
                  },
                  select: { id: true },
                })
              : null;
            if (!sentCode) {
              throw new AuthFailure("Verification email could not be sent. Please try again later.");
            }
          }
          throw new AuthFailure("EMAIL_VERIFICATION_REQUIRED");
        }
        await prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: 0, lockedUntil: null },
        });

        const role = Object.values(UserRole).find((candidate) => candidate === user.role);
        if (!role) throw new AuthFailure("Account role is invalid. Please contact support.");
        const staffProfile = user.role === UserRole.ShopStaff
          ? await prisma.shopStaff.findFirst({
              where: { userId: user.id, isActive: true },
              select: { branchIds: true, customRoleId: true },
            })
          : null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role,
          shopId: user.shopId || undefined,
          courierId: user.courierId || undefined,
          branchIds: staffProfile?.branchIds || [],
          customRoleId: staffProfile?.customRoleId || undefined,
          twoFactorVerified: false,
        };
      }),
    }),
    CredentialsProvider({
      id: "email-otp",
      name: "Email OTP",
      credentials: {
        email: { label: "Email", type: "email" },
        otp: { label: "OTP Code", type: "text" },
        totp: { label: "Authenticator Code", type: "text" },
        newPassword: { label: "New Password", type: "password" },
      },
      authorize: safeAuthorize(async (credentials, request) => {
        if (!credentials?.email || !credentials?.otp) {
          throw new AuthFailure("Fadlan geli email-kaaga iyo koodhka OTP-ga / Please provide email and OTP code.");
        }

        const inputOtp = credentials.otp.trim();
        if (!/^\d{6}$/.test(inputOtp)) throw new AuthFailure("Enter the 6-digit verification code.");
        const user = await findLoginUser(credentials.email);
        if (!user) throw new AuthFailure("Invalid or expired verification code.");

        if (!user.isActive) {
          throw new AuthFailure("Akoonkaagu waa xiran yahay / Your account has been suspended.");
        }

        const now = new Date();
        if (isAccountLocked(user.lockedUntil, now)) {
          throw new AuthFailure("Too many failed attempts. Try again in 30 minutes.");
        }

        const role = Object.values(UserRole).find((candidate) => candidate === user.role);
        if (!role) {
          throw new AuthFailure("Account role is invalid. Please contact support.");
        }
        const resetRequested = Boolean(credentials.newPassword);
        const newPassword = resetRequested ? passwordInput.safeParse(credentials.newPassword) : null;
        if (newPassword && !newPassword.success) throw new AuthFailure("Choose a valid new password.");
        if (resetRequested && (user.registrationPending ||
          ((role === UserRole.SystemAdmin || role === UserRole.SystemStaff) && !user.twoFactorEnabled))) {
          throw new AuthFailure("Password recovery is unavailable until account security setup is complete.");
        }

        const otpRecord = await prisma.otpToken.findFirst({
          where: {
            userId: user.id,
            purpose: user.registrationPending ? "registration" : resetRequested ? "password-reset" : "login",
            deliveredAt: { not: null, isSet: true },
            used: false,
            expiresAt: { gt: now },
          },
          orderBy: { createdAt: "desc" },
        });

        const validOtp = otpRecord && await bcrypt.compare(inputOtp, otpRecord.tokenHash);
        if (!validOtp) {
          await recordFailedAttempt(user, now);
          throw new AuthFailure("Koodhka OTP-gu waa khalad ama wuu dhacay / Invalid or expired OTP code.");
        }

        let recoveryCodeHash: string | null = null;
        if (user.twoFactorEnabled) {
          let validTotp = false;
          if (credentials.totp && user.twoFactorSecret) {
            const authenticatorInput = credentials.totp.trim().toUpperCase();
            validTotp = verifyTotpCode(decryptTotpSecret(user.twoFactorSecret), authenticatorInput);
            if (!validTotp && /^[A-F0-9]{20}$/.test(authenticatorInput)) {
              recoveryCodeHash = hashRecoveryCode(authenticatorInput);
              validTotp = user.twoFactorRecoveryCodes.includes(recoveryCodeHash);
            }
          }
          if (!validTotp) {
            await recordFailedAttempt(user, now);
            throw new AuthFailure("A valid authenticator code is required.");
          }
        }

        const newHash = newPassword?.success ? await bcrypt.hash(newPassword.data, 12) : undefined;
        const passwordChangedAt = newHash ? new Date() : user.passwordChangedAt;
        await prisma.$transaction(async (tx) => {
          const consumed = await tx.otpToken.updateMany({
            where: { id: otpRecord.id, used: false, expiresAt: { gt: new Date() } },
            data: { used: true },
          });
          if (consumed.count !== 1) throw new AuthFailure("Invalid or expired verification code.");

          const updated = await tx.user.updateMany({
            where: {
              id: user.id, isActive: true,
              ...(user.registrationPending ? { registrationPending: true, registrationProof: user.registrationProof } : {}),
              ...(recoveryCodeHash ? { twoFactorRecoveryCodes: { has: recoveryCodeHash } } : {}),
              OR: [{ lockedUntil: null }, { lockedUntil: { isSet: false } }, { lockedUntil: { lte: new Date() } }],
            },
            data: {
              failedLoginAttempts: 0, lockedUntil: null,
              ...(newHash ? { passwordHash: newHash, passwordChangedAt } : {}),
              ...(user.registrationPending ? { registrationPending: false, registrationProof: null } : {}),
              ...(recoveryCodeHash ? { twoFactorRecoveryCodes: { set: user.twoFactorRecoveryCodes.filter((hash) => hash !== recoveryCodeHash) } } : {}),
            },
          });
          if (updated.count !== 1) throw new AuthFailure("Verification could not be completed.");
        });

        const device = trustedDeviceValue({ id: user.id, passwordChangedAt }, Date.now() + TRUSTED_DEVICE_SECONDS * 1000);
        if (device && request.headers?.host) {
          const cookieStore = await cookies();
          cookieStore.set(TRUSTED_DEVICE_COOKIE, device, {
            httpOnly: true, sameSite: "lax", path: "/api/auth",
            secure: process.env.NEXTAUTH_URL?.startsWith("https://") ?? process.env.NODE_ENV === "production",
            maxAge: TRUSTED_DEVICE_SECONDS,
          });
        }

        const staffProfile = user.role === UserRole.ShopStaff
          ? await prisma.shopStaff.findFirst({
              where: { userId: user.id, isActive: true },
              select: { branchIds: true, customRoleId: true },
            })
          : null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role,
          shopId: user.shopId || undefined,
          courierId: user.courierId || undefined,
          branchIds: staffProfile?.branchIds || [],
          customRoleId: staffProfile?.customRoleId || undefined,
          twoFactorVerified: user.twoFactorEnabled,
        };
      }),
    }),
  ],
  events: {
    async signIn({ user, account }) {
      try {
        await recordAuditEvent({
          actorId: user.id,
          actorRole: user.role,
          action: "auth.sign_in",
          entityType: "User",
          entityId: user.id,
          metadata: { provider: account?.provider ?? "credentials" },
        });
      } catch {
        console.warn("[auth] Sign-in audit event could not be persisted.");
      }
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.authenticatedAt = Date.now();
        token.role = (user as unknown as { role: UserRole }).role;
        token.shopId = (user as unknown as { shopId?: string }).shopId;
        token.courierId = (user as unknown as { courierId?: string }).courierId;
        token.branchIds = (user as unknown as { branchIds?: string[] }).branchIds;
        token.customRoleId = (user as unknown as { customRoleId?: string }).customRoleId;
        token.twoFactorVerified = (user as unknown as { twoFactorVerified?: boolean }).twoFactorVerified === true;
      }

      if (typeof token.id === "string") {
        const currentUser = await prisma.user.findUnique({
          where: { id: token.id },
          select: {
            isActive: true,
            registrationPending: true,
            passwordChangedAt: true,
            role: true,
            twoFactorEnabled: true,
            shopId: true,
            courierId: true,
            platformStaffRoleId: true,
            staffProfiles: {
              where: { isActive: true },
              select: { branchIds: true, customRoleId: true },
              take: 1,
            },
          },
        });

        if (!currentUser?.isActive || currentUser.registrationPending ||
          (currentUser.passwordChangedAt && currentUser.passwordChangedAt.getTime() > Number(token.authenticatedAt ?? 0))) {
          token.id = "";
          token.role = UserRole.Customer;
          token.shopId = undefined;
          token.courierId = undefined;
          token.branchIds = [];
          token.customRoleId = undefined;
          return token;
        }

        const staffProfile = currentUser.staffProfiles[0];
        token.role = currentUser.role as UserRole;
        if (currentUser.role === UserRole.SystemAdmin || currentUser.role === UserRole.SystemStaff) {
          token.twoFactorSetupRequired = !currentUser.twoFactorEnabled;
        } else {
          token.twoFactorSetupRequired = false;
          token.twoFactorVerified = false;
        }
        token.shopId = currentUser.shopId || undefined;
        token.courierId = currentUser.courierId || undefined;
        token.customRoleId = currentUser.platformStaffRoleId || staffProfile?.customRoleId || undefined;
        token.branchIds = staffProfile?.branchIds || [];
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
        session.user.shopId = token.shopId as string | undefined;
        session.user.courierId = token.courierId as string | undefined;
        session.user.branchIds = token.branchIds as string[] | undefined;
        session.user.customRoleId = token.customRoleId as string | undefined;
        session.user.twoFactorVerified = token.twoFactorVerified === true;
        session.user.twoFactorSetupRequired = token.twoFactorSetupRequired === true;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default authOptions;
