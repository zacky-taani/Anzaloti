import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { evaluateTrustBadges } from "@/lib/marketplace";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const limit = Math.min(Number(searchParams.get("limit")) || 50, 100);

    const where: any = {
      status: "Approved",
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
      ];
    }

    const shops = await prisma.shop.findMany({
      where,
      include: {
        branches: { where: { isActive: true } },
        _count: {
          select: {
            products: { where: { status: "Approved" } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    const enrichedShops = shops.map((s) => {
      const badges = evaluateTrustBadges({
        status: s.status,
        isOfficial: s.plan === "Premium" || s.plan === "Enterprise",
        hasExpressDelivery: s.branches.length > 0,
        rating: 4.9,
        totalOrders: 50,
      });

      return {
        id: s.id,
        name: s.name,
        slug: s.slug,
        plan: s.plan,
        category: "Groceries & Fresh Mart",
        location: s.branches[0]?.address || "Mogadishu, Somalia",
        branchesCount: s.branches.length,
        productsCount: s._count.products,
        rating: 4.9,
        reviewsCount: 30 + s.branches.length * 15,
        isVerified: s.status === "Approved",
        isOfficialStore: s.plan === "Premium" || s.plan === "Enterprise",
        isAnzalotiExpress: s.branches.length > 0,
        badges,
      };
    });

    return NextResponse.json({
      success: true,
      shops: enrichedShops,
      total: enrichedShops.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to load marketplace shops";
    console.error("[Get Marketplace Shops Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
