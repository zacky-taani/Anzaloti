import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { devShopsStore } from "@/lib/dev-store";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await getPlatformStaffSession("shops:view");
    if ("response" in auth) return auth.response;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const whereClause: { status?: string } = {};
    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    try {
      const shops = await prisma.shop.findMany({
        where: whereClause,
        include: {
          applications: {
            orderBy: { submittedAt: "desc" },
            include: { documents: true },
          },
          extraDocRequests: {
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({
        success: true,
        data: shops,
        total: shops.length,
      });
    } catch {
      // Dev in-memory fallback
      let data = [...devShopsStore];
      if (status && status !== "ALL") {
        data = data.filter((s) => s.status === status);
      }
      return NextResponse.json({
        success: true,
        data,
        total: data.length,
      });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch shops";
    console.error("[Admin Get Shops Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
