import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { UserRole } from "./types";
import { canAccessWithTwoFactor } from "./lib/auth-security";
import { getRoleRedirectUrl } from "./lib/rbac";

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

  // Seamless backwards-compatible redirects for legacy top-level routes
  if (pathname === "/branches" || pathname.startsWith("/branches/")) {
    return NextResponse.redirect(new URL(pathname.replace("/branches", "/vendor/branches"), request.url));
  }
  if (pathname === "/inventory" || pathname.startsWith("/inventory/")) {
    return NextResponse.redirect(new URL(pathname.replace("/inventory", "/vendor/inventory"), request.url));
  }
  if (pathname === "/staff" || pathname.startsWith("/staff/")) {
    return NextResponse.redirect(new URL(pathname.replace("/staff", "/vendor/staff"), request.url));
  }
  if (pathname === "/payments" || pathname.startsWith("/payments/")) {
    return NextResponse.redirect(new URL(pathname.replace("/payments", "/admin/payments"), request.url));
  }
  if (pathname === "/couriers" || pathname.startsWith("/couriers/")) {
    return NextResponse.redirect(new URL(pathname.replace("/couriers", "/admin/couriers"), request.url));
  }
  if (pathname === "/security" || pathname.startsWith("/security/")) {
    return NextResponse.redirect(new URL(pathname.replace("/security", "/admin/security"), request.url));
  }
  if (pathname === "/roles" || pathname.startsWith("/roles/")) {
    return NextResponse.redirect(new URL(pathname.replace("/roles", "/admin/roles"), request.url));
  }
  if (pathname === "/disputes" || pathname.startsWith("/disputes/")) {
    return NextResponse.redirect(new URL(pathname.replace("/disputes", "/admin/disputes"), request.url));
  }

  const adminSurface = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  const vendorSurface = pathname.startsWith("/vendor") || pathname.startsWith("/api/vendor");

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
    if (!canAccessWithTwoFactor(role, token.twoFactorVerified)) {
      if (pathname.startsWith("/api/")) {
        return authorizationFailure(request, 403, "Complete two-factor authentication before accessing platform operations.");
      }
      return NextResponse.redirect(new URL("/admin", request.url));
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

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    if (!token) {
      return authorizationFailure(request, 401, "Authentication required");
    }
    if (role !== UserRole.Customer) {
      return NextResponse.redirect(new URL(getRoleRedirectUrl(role || UserRole.Customer), request.url));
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
    "/payments/:path*",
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
    "/dashboard",
    "/dashboard/:path*",
    "/delivery/:path*",
    "/courier-application/:path*",
    "/api/delivery/:path*",
  ],
};
