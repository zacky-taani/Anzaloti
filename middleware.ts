import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { UserRole } from "./types";
import { canAccessWithTwoFactor } from "./lib/auth-security";

function authorizationFailure(request: NextRequest, status: 401 | 403, message: string) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ success: false, error: message }, { status });
  }

  if (status === 401) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(new URL("/", request.url));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminSurface =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/admin") ||
    ["/shops", "/products", "/payments", "/categories", "/disputes", "/finance", "/couriers", "/roles", "/security"]
      .some((surface) => pathname === surface || pathname.startsWith(`${surface}/`));
  const vendorSurface =
    pathname.startsWith("/vendor") ||
    pathname.startsWith("/api/vendor") ||
    ["/branches", "/inventory", "/staff"]
      .some((surface) => pathname === surface || pathname.startsWith(`${surface}/`));

  if (pathname.startsWith("/_next")) {
    return NextResponse.next();
  }

  // Get NextAuth token from request
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const role = token?.role as UserRole | undefined;

  // Protect Admin Portal
  if (adminSurface) {
    if (!token) {
      return authorizationFailure(request, 401, "Authentication required");
    }
    if (role !== UserRole.SystemAdmin && role !== UserRole.SystemStaff) {
      return authorizationFailure(request, 403, "Admin access required");
    }
    const isTwoFactorSetup = pathname === "/security" || pathname.startsWith("/security/");
    if (!canAccessWithTwoFactor(role, token.twoFactorVerified, isTwoFactorSetup)) {
      return authorizationFailure(request, 403, "Complete two-factor authentication before accessing platform operations.");
    }
  }

  // Protect Vendor Portal
  if (vendorSurface && !pathname.startsWith("/api/vendor/apply")) {
    if (!token) {
      return authorizationFailure(request, 401, "Authentication required");
    }
    if (role !== UserRole.ShopOwner && role !== UserRole.ShopStaff && role !== UserRole.SystemAdmin) {
      return authorizationFailure(request, 403, "Vendor access required");
    }
  }

  if (pathname.startsWith("/api/vendor/apply")) {
    if (!token) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }
    if (
      role !== UserRole.Customer &&
      role !== UserRole.ShopOwner &&
      role !== UserRole.SystemAdmin
    ) {
      return authorizationFailure(request, 403, "You are not authorized to apply for a shop");
    }
  }

  if (pathname.startsWith("/courier-application")) {
    if (!token) {
      return authorizationFailure(request, 401, "Authentication required");
    }
    if (role !== UserRole.Customer && role !== UserRole.Courier) {
      return authorizationFailure(request, 403, "Courier application access required");
    }
  }

  // Protect Delivery Courier Portal
  if (pathname.startsWith("/delivery") || pathname.startsWith("/api/delivery")) {
    if (!token) {
      return authorizationFailure(request, 401, "Authentication required");
    }
    if (role !== UserRole.Courier && role !== UserRole.SystemAdmin) {
      return authorizationFailure(request, 403, "Courier access required");
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/shops/:path*",
    "/products/:path*",
    "/payments/:path*",
    "/categories/:path*",
    "/disputes/:path*",
    "/finance/:path*",
    "/couriers/:path*",
    "/roles/:path*",
    "/security/:path*",
    "/vendor/:path*",
    "/api/vendor/:path*",
    "/branches/:path*",
    "/inventory/:path*",
    "/staff/:path*",
    "/delivery/:path*",
    "/courier-application/:path*",
    "/api/delivery/:path*",
  ],
};
