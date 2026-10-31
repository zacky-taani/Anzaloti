import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { evaluateTrustBadges } from "@/lib/marketplace";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const slug = (await params).slug;

    let shop = await prisma.shop.findUnique({
      where: { slug },
      include: {
        branches: { where: { isActive: true } },
      },
    });

    if (!shop && slug.length === 24) {
      shop = await prisma.shop.findUnique({
        where: { id: slug },
        include: {
          branches: { where: { isActive: true } },
        },
      });
    }

    if (!shop) {
      return NextResponse.json(
        { success: false, error: "Dukaanka lama helin / Shop not found" },
        { status: 404 }
      );
    }

    const badges = evaluateTrustBadges({
      status: shop.status,
      isOfficial: shop.plan === "Premium",
      hasExpressDelivery: shop.branches.some((b) => b.isActive),
      rating: 4.9,
      totalOrders: 145,
    });

    const products = await prisma.product.findMany({
      where: { shopId: shop.id, status: "Approved" },
      include: {
        category: { select: { id: true, nameEn: true, nameSo: true, slug: true } },
        variants: { where: { isActive: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    const enrichedProducts = products.map((p) => ({
      ...p,
      primaryImage: p.images.find((img) => img.isPrimary)?.fileUrl || p.images[0]?.fileUrl || "/placeholder-product.png",
      minPrice: p.variants.length > 0 ? Math.min(...p.variants.map((v) => v.price)) : 0,
      maxPrice: p.variants.length > 0 ? Math.max(...p.variants.map((v) => v.price)) : 0,
    }));

    return NextResponse.json({
      success: true,
      shop: {
        id: shop.id,
        name: shop.name,
        slug: shop.slug,
        description: shop.description,
        plan: shop.plan,
        status: shop.status,
        badges,
        branches: shop.branches,
      },
      products: enrichedProducts,
      totalProducts: enrichedProducts.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch shop";
    console.error("[Get Shop Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
