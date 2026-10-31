import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { UserRole } from "@/types";
import { canAccessWithTwoFactor } from "@/lib/auth-security";

export async function getAuthorizedSession(...allowedRoles: UserRole[]) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return {
      response: NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  if (!allowedRoles.includes(session.user.role)) {
    return {
      response: NextResponse.json(
        { success: false, error: "You are not authorized to perform this action" },
        { status: 403 }
      ),
    };
  }

  if (!canAccessWithTwoFactor(session.user.role, session.user.twoFactorVerified)) {
    return {
      response: NextResponse.json(
        { success: false, error: "Complete two-factor authentication before accessing platform operations." },
        { status: 403 }
      ),
    };
  }

  return { session };
}
