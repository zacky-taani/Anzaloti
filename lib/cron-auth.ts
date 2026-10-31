import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

export function authorizeCronRequest(request: Request): NextResponse | null {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("[Cron Authentication Error]: CRON_SECRET is not configured.");
    return NextResponse.json(
      { success: false, error: "Cron authentication is not configured." },
      { status: 503 }
    );
  }

  const expected = Buffer.from(`Bearer ${secret}`);
  const supplied = Buffer.from(request.headers.get("authorization") || "");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
