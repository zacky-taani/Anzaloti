import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await getPlatformStaffSession("catalog:approve_products");
    if ("response" in auth) return auth.response;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const whereClause: { status?: string } = {};
    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        shop: { select: { id: true, name: true, slug: true, email: true } },
        category: { select: { id: true, nameEn: true, nameSo: true } },
        variants: true,
        images: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const pendingCount = await prisma.product.count({ where: { status: "PendingApproval" } });
    const approvedCount = await prisma.product.count({ where: { status: "Approved" } });
    const rejectedCount = await prisma.product.count({ where: { status: "Rejected" } });

    return NextResponse.json({
      success: true,
      products,
      total: products.length,
      counts: {
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch admin products";
    console.error("[Admin Get Products Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
