import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await getPlatformStaffSession("payments:verify");
    if ("response" in auth) return auth.response;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "Pending";

    const payments = await prisma.manualPaymentRequest.findMany({
      where: status === "all" ? {} : { status },
      orderBy: { submittedAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      payments,
      total: payments.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to load payments";
    console.error("[Admin Get Payments Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
