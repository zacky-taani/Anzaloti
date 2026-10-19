import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { UserRole } from "./types";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Static assets and internal next routes bypass
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Get NextAuth token from request
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET || "anzaloti_default_development_secret_key_32_chars",
  });

  const role = token?.role as UserRole | undefined;

  // Protect Admin Portal
  if (pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login?callbackUrl=" + encodeURIComponent(pathname), request.url));
    }
    if (role !== UserRole.SystemAdmin && role !== UserRole.SystemStaff) {
      return NextResponse.redirect(new URL("/?unauthorized=admin", request.url));
    }
  }

  // Protect Vendor Portal
  if (pathname.startsWith("/vendor")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login?callbackUrl=" + encodeURIComponent(pathname), request.url));
    }
    if (role !== UserRole.ShopOwner && role !== UserRole.ShopStaff && role !== UserRole.SystemAdmin) {
      return NextResponse.redirect(new URL("/?unauthorized=vendor", request.url));
    }
  }

  // Protect Delivery Courier Portal
  if (pathname.startsWith("/delivery")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login?callbackUrl=" + encodeURIComponent(pathname), request.url));
    }
    if (role !== UserRole.Courier && role !== UserRole.SystemAdmin) {
      return NextResponse.redirect(new URL("/?unauthorized=courier", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/vendor/:path*",
    "/delivery/:path*",
  ],
};
