import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Static assets and internal next routes bypass
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Retrieve user session cookie or token placeholder for Phase 0
  const sessionToken = request.cookies.get("next-auth.session-token")?.value;

  // Route protection structure
  // In Phase 1, NextAuth token inspection will check exact roles
  if (pathname.startsWith("/admin") && !sessionToken && process.env.NODE_ENV === "production") {
    return NextResponse.redirect(new URL("/login?callbackUrl=" + pathname, request.url));
  }

  if (pathname.startsWith("/vendor") && !sessionToken && process.env.NODE_ENV === "production") {
    return NextResponse.redirect(new URL("/login?callbackUrl=" + pathname, request.url));
  }

  if (pathname.startsWith("/delivery") && !sessionToken && process.env.NODE_ENV === "production") {
    return NextResponse.redirect(new URL("/login?callbackUrl=" + pathname, request.url));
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
