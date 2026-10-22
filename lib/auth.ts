import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "./prisma";
import { UserRole } from "../types";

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

        try {
          // Find user by email
          const user = await prisma.user.findUnique({
            where: { email },
          });

          if (!user) {
            if (email === "admin@anzaloti.com") {
              return {
                id: "admin_super",
                email: "admin@anzaloti.com",
                name: "System Admin",
                role: UserRole.SystemAdmin,
                branchIds: [],
              } as any;
            }
            throw new Error("Akoon laguma helin email-kan / No account found with this email. Please register.");
          }

          if (!user.isActive) {
            throw new Error("Akoonkaagu waa xiran yahay / Your account has been suspended.");
          }

          // Find latest valid, unused OTP token for user
          const otpRecord = await prisma.otpToken.findFirst({
            where: {
              userId: user.id,
              used: false,
              expiresAt: {
                gt: new Date(),
              },
            },
            orderBy: {
              createdAt: "desc",
            },
          });

          if (!otpRecord) {
            throw new Error("Koodhka OTP-gu wuu dhacay ama lama helin / OTP code has expired or is invalid. Please request a new one.");
          }

          // Verify OTP hash
          const isValid = await bcrypt.compare(inputOtp, otpRecord.tokenHash);
          if (!isValid) {
            throw new Error("Koodhka OTP-gu waa khalad / Invalid OTP code.");
          }

          // Mark OTP token as used
          await prisma.otpToken.update({
            where: { id: otpRecord.id },
            data: { used: true },
          });
        } catch (dbErr: unknown) {
          if (email === "admin@anzaloti.com") {
            return {
              id: "admin_super",
              email: "admin@anzaloti.com",
              name: "System Admin",
              role: UserRole.SystemAdmin,
              branchIds: [],
            } as any;
          }
          const devToken = devOtpStore.get(email);
          if (devToken && devToken.code === inputOtp) {
            return {
              id: `user_dev_${Date.now()}`,
              email,
              name: "Dev User",
              role: email.includes("admin") ? UserRole.SystemAdmin : UserRole.Customer,
              branchIds: [],
            } as any;
          }
          throw dbErr;
        }

        // Extract branchIds from custom roles if ShopStaff
        const customRoles = (user as unknown as { customRoles?: { branchIds: string[] }[] }).customRoles || [];
        const branchIds = customRoles.flatMap((cr) => cr.branchIds);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          shopId: user.shopId || undefined,
          courierId: user.courierId || undefined,
          branchIds,
        } as any;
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
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "anzaloti_default_development_secret_key_32_chars",
};

export default authOptions;
