import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { evaluateTrustBadges } from "@/lib/marketplace";

export const dynamic = "force-dynamic";

const SHOP_COVERS: Record<string, string> = {
  "bakaara-fresh": "/shops/shop-bakaara.jpg",
  "bakaara-fresh-supermarket": "/shops/shop-bakaara.jpg",
  "dalsan-organic": "/shops/shop-dalsan.jpg",
  "hodan-wholesale": "/shops/shop-hodan.jpg",
  "wadajir-fruits": "/shops/shop-wadajir.jpg",
  "liido-marine-market": "/shops/shop-liido.jpg",
  "hargeisa-central-plaza": "/shops/shop-hargeisa.jpg",
  "km4-artisan-bakery": "/shops/shop-vienna.jpg",
  "hodan-electronics-hub": "/shops/shop-electronics.jpg",
  "bakaara-fashion-house": "/shops/shop-fashion.jpg",
  "hodan-home-furniture": "/shops/shop-furniture.jpg",
  "liido-beauty-studio": "/shops/shop-beauty.jpg",
  "wadajir-sports-house": "/shops/shop-sports.jpg",
  "hodan-baby-kids": "/shops/shop-baby.jpg",
};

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
      where: {
        ...where,
        products: { some: { status: "Approved" } },
      },
      include: {
        branches: { where: { isActive: true } },
        products: {
          where: { status: "Approved" },
          take: 1,
          orderBy: { createdAt: "desc" },
          include: {
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
            category: { select: { nameEn: true, nameSo: true } },
          },
        },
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
      });
      const branch = s.branches[0];
      const coverProduct = s.products[0];
      const productImage = coverProduct?.images[0]?.fileUrl;
      const city = branch?.city || "Mogadishu";
      const location = branch?.address
        ? branch.city && !branch.address.includes(branch.city)
          ? `${branch.address}, ${branch.city}`
          : branch.address
        : city;

      return {
        id: s.id,
        name: s.name,
        slug: s.slug,
        plan: s.plan,
        description: s.description,
        logoUrl: s.logoUrl,
        imageUrl: s.logoUrl || SHOP_COVERS[s.slug] || productImage || "/shops/shop-bakaara.jpg",
        category: coverProduct?.category?.nameEn || "Marketplace",
        categorySo: coverProduct?.category?.nameSo || "Suuqa",
        location,
        city,
        branchesCount: s.branches.length,
        productsCount: s._count.products,
        isVerified: s.status === "Approved",
        badges,
      };
    });

    return NextResponse.json({
      success: true,
      shops: enrichedShops,
      total: enrichedShops.length,
    });
  } catch (error: unknown) {
    console.error("[Get Marketplace Shops Error]:", error);
    return NextResponse.json(
      { success: false, shops: [], total: 0, error: "Failed to fetch shops" },
      { status: 500 }
    );
  }
}
