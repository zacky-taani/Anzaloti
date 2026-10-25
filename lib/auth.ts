import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "./prisma";
import { UserRole } from "../types";

if (process.env.NODE_ENV === "production" && !process.env.NEXTAUTH_SECRET) {
  throw new Error("NEXTAUTH_SECRET must be configured in production.");
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 60, // 30-minute inactivity expiry per Analysis.md §11.1
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      id: "email-otp",
      name: "Email OTP",
      credentials: {
        email: { label: "Email", type: "email" },
        otp: { label: "OTP Code", type: "text" },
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

        const role = Object.values(UserRole).find((candidate) => candidate === user.role);
        if (!role) {
          throw new Error("Account role is invalid. Please contact support.");
        }

        const now = new Date();
        const otpRecord = await prisma.otpToken.findFirst({
          where: {
            userId: user.id,
            used: false,
            expiresAt: { gt: now },
          },
          orderBy: { createdAt: "desc" },
        });

        if (!otpRecord || !(await bcrypt.compare(inputOtp, otpRecord.tokenHash))) {
          throw new Error("Koodhka OTP-gu waa khalad ama wuu dhacay / Invalid or expired OTP code.");
        }

        const consumed = await prisma.otpToken.updateMany({
          where: { id: otpRecord.id, used: false, expiresAt: { gt: now } },
          data: { used: true },
        });

        if (consumed.count !== 1) {
          throw new Error("Koodhka OTP-ga mar hore ayaa la isticmaalay / OTP code has already been used.");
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
      }

      if (typeof token.id === "string") {
        const currentUser = await prisma.user.findUnique({
          where: { id: token.id },
          select: {
            isActive: true,
            role: true,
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
        token.shopId = currentUser.shopId || undefined;
        token.courierId = currentUser.courierId || undefined;
        token.customRoleId = currentUser.platformStaffRoleId || staffProfile?.customRoleId || undefined;
        token.branchIds = staffProfile?.branchIds || [];
        token.customRoleId = staffProfile?.customRoleId || undefined;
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
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default authOptions;
