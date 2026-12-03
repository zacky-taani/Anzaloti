import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "./prisma";
import { UserRole } from "../types";
import { getLoginLockUntil, isAccountLocked, SESSION_MAX_AGE_SECONDS } from "./auth-security";
import { decryptTotpSecret, hashRecoveryCode, verifyTotpCode } from "./two-factor";

if (process.env.NODE_ENV === "production" && !process.env.NEXTAUTH_SECRET) {
  throw new Error("NEXTAUTH_SECRET must be configured in production.");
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
      name: "Username or Email and Password",
      credentials: {
        email: { label: "Username or Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Fadlan geli email-kaaga/magacaaga iyo password-kaaga / Please provide email/username and password.");
        }

        const identifier = credentials.email.trim();
        const emailLower = identifier.toLowerCase();

        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { email: emailLower },
              { name: identifier },
            ],
          },
        });

        if (!user) {
          throw new Error("Akoon laguma helin xogtan / No account found with this email or username. Please register.");
        }

        if (!user.isActive) {
          throw new Error("Akoonkaagu waa xiran yahay / Your account has been suspended.");
        }

        const now = new Date();
        if (isAccountLocked(user.lockedUntil, now)) {
          throw new Error("Too many failed attempts. Try again in 30 minutes.");
        }

        if (!user.passwordHash) {
          throw new Error("Akoonkani ma laha password. Fadlan ku gal koodhka OTP-ga / This account has no password set. Please log in with OTP.");
        }

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isValid) {
          const failedUser = await prisma.user.update({
            where: { id: user.id },
            data: { failedLoginAttempts: { increment: 1 } },
            select: { failedLoginAttempts: true },
          });
          const lockedUntil = getLoginLockUntil(failedUser.failedLoginAttempts, now);
          if (lockedUntil) {
            await prisma.user.update({
              where: { id: user.id },
              data: { lockedUntil },
            });
          }
          throw new Error("Password-ku waa khalad / Incorrect password.");
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: 0, lockedUntil: null },
        });

        const role = Object.values(UserRole).find((candidate) => candidate === user.role) || UserRole.Customer;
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
      },
    }),
    CredentialsProvider({
      id: "email-otp",
      name: "Email OTP",
      credentials: {
        email: { label: "Email", type: "email" },
        otp: { label: "OTP Code", type: "text" },
        totp: { label: "Authenticator Code", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.otp) {
          throw new Error("Fadlan geli email-kaaga iyo koodhka OTP-ga / Please provide email and OTP code.");
        }

        const email = credentials.email.toLowerCase().trim();
        const inputOtp = credentials.otp.trim();

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user) {
          throw new Error("Akoon laguma helin email-kan / No account found with this email. Please register.");
        }

        if (!user.isActive) {
          throw new Error("Akoonkaagu waa xiran yahay / Your account has been suspended.");
        }

        const now = new Date();
        if (isAccountLocked(user.lockedUntil, now)) {
          throw new Error("Too many failed attempts. Try again in 30 minutes.");
        }

        const role = Object.values(UserRole).find((candidate) => candidate === user.role);
        if (!role) {
          throw new Error("Account role is invalid. Please contact support.");
        }

        const otpRecord = await prisma.otpToken.findFirst({
          where: {
            userId: user.id,
            used: false,
            expiresAt: { gt: now },
          },
          orderBy: { createdAt: "desc" },
        });

        const validOtp = otpRecord && await bcrypt.compare(inputOtp, otpRecord.tokenHash);
        if (!validOtp) {
          const failedUser = await prisma.user.update({
            where: { id: user.id },
            data: { failedLoginAttempts: { increment: 1 } },
            select: { failedLoginAttempts: true },
          });
          const lockedUntil = getLoginLockUntil(failedUser.failedLoginAttempts, now);
          if (lockedUntil) {
            await prisma.user.update({
              where: { id: user.id },
              data: { lockedUntil },
            });
          }
          throw new Error("Koodhka OTP-gu waa khalad ama wuu dhacay / Invalid or expired OTP code.");
        }

        const isPlatformStaff = user.role === UserRole.SystemAdmin || user.role === UserRole.SystemStaff;
        let recoveryCodeHash: string | null = null;
        if (isPlatformStaff && user.twoFactorEnabled) {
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
            const failedUser = await prisma.user.update({
              where: { id: user.id },
              data: { failedLoginAttempts: { increment: 1 } },
              select: { failedLoginAttempts: true },
            });
            const lockedUntil = getLoginLockUntil(failedUser.failedLoginAttempts, now);
            if (lockedUntil) {
              await prisma.user.update({ where: { id: user.id }, data: { lockedUntil } });
            }
            throw new Error("A valid authenticator code is required.");
          }
        }

        const consumed = await prisma.otpToken.updateMany({
          where: { id: otpRecord.id, used: false, expiresAt: { gt: now } },
          data: { used: true },
        });

        if (consumed.count !== 1) {
          throw new Error("Koodhka OTP-ga mar hore ayaa la isticmaalay / OTP code has already been used.");
        }

        if (recoveryCodeHash) {
          const recoveryCodeConsumed = await prisma.user.updateMany({
            where: { id: user.id, twoFactorRecoveryCodes: { has: recoveryCodeHash } },
            data: {
              twoFactorRecoveryCodes: {
                set: user.twoFactorRecoveryCodes.filter((hash) => hash !== recoveryCodeHash),
              },
            },
          });
          if (recoveryCodeConsumed.count !== 1) {
            throw new Error("Authenticator recovery code has already been used.");
          }
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: 0, lockedUntil: null },
        });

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
          twoFactorVerified: isPlatformStaff && user.twoFactorEnabled,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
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

        if (!currentUser?.isActive) {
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
