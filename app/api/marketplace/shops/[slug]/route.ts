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

    if (!shop && /^[a-fA-F0-9]{24}$/.test(slug)) {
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

    const mainBranch = shop.branches.find((branch) => branch.isMain) || shop.branches[0] || null;
    const enrichedProducts = products.map((p) => ({
      ...p,
      primaryImage: p.images.find((img) => img.isPrimary)?.fileUrl || p.images[0]?.fileUrl || "/products/digital-camera.jpg",
      minPrice: p.variants.length > 0 ? Math.min(...p.variants.map((v) => v.price)) : 0,
      maxPrice: p.variants.length > 0 ? Math.max(...p.variants.map((v) => v.price)) : 0,
      defaultVariantId: p.variants[0]?.id || null,
      defaultBranchId: mainBranch?.id || null,
      defaultBranchName: mainBranch?.name || null,
    }));

    const shopCovers: Record<string, string> = {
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
    const coverImage =
      shop.logoUrl ||
      shopCovers[shop.slug] ||
      enrichedProducts[0]?.primaryImage ||
      "/shops/shop-bakaara.jpg";

    return NextResponse.json({
      success: true,
      shop: {
        id: shop.id,
        name: shop.name,
        slug: shop.slug,
        description: shop.description,
        plan: shop.plan,
        status: shop.status,
        logoUrl: shop.logoUrl,
        imageUrl: coverImage,
        location: mainBranch
          ? mainBranch.city && !mainBranch.address.includes(mainBranch.city)
            ? `${mainBranch.address}, ${mainBranch.city}`
            : mainBranch.address
          : "Mogadishu",
        city: mainBranch?.city || "Mogadishu",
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
