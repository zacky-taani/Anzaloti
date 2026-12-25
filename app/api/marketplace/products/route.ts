import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const categorySlug = searchParams.get("category");
    const shopSlug = searchParams.get("shop");
    const sort = searchParams.get("sort") || "latest"; // "latest" | "price_asc" | "price_desc"
    const limit = Math.min(Number(searchParams.get("limit")) || 24, 100);

    const andConditions: any[] = [
      {
        OR: [
          { status: "Approved" },
          { status: "PendingApproval", approvedVersion: { not: null } },
        ],
      },
      { shop: { status: "Approved" } },
    ];

    if (search) {
      andConditions.push({
        OR: [
          { nameEn: { contains: search, mode: "insensitive" } },
          { nameSo: { contains: search, mode: "insensitive" } },
          { descriptionEn: { contains: search, mode: "insensitive" } },
          { descriptionSo: { contains: search, mode: "insensitive" } },
        ],
      });
    }

    if (categorySlug && categorySlug !== "all" && categorySlug !== "All Categories") {
      const category = await prisma.category.findFirst({
        where: {
          OR: [
            { slug: categorySlug },
            ...(categorySlug.length === 24 ? [{ id: categorySlug }] : []),
            { nameEn: { equals: categorySlug, mode: "insensitive" } },
          ],
        },
      });
      if (category) {
        andConditions.push({ categoryId: category.id });
      } else {
        return NextResponse.json({
          success: true,
          products: [],
          total: 0,
        });
      }
    }

    if (shopSlug) {
      const shop = await prisma.shop.findUnique({
        where: { slug: shopSlug },
      });
      if (shop) {
        andConditions.push({ shopId: shop.id });
      }
    }

    const where = { AND: andConditions };

    let orderBy: any = { createdAt: "desc" };
    if (sort === "oldest") orderBy = { createdAt: "asc" };

    const products = await prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, nameEn: true, nameSo: true, slug: true } },
        variants: { where: { isActive: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy,
      take: limit,
    });

    // Also get shop info for each product
    const shopIds = Array.from(new Set(products.map((p) => p.shopId)));
    const shops = await prisma.shop.findMany({
      where: { id: { in: shopIds } },
      select: { id: true, name: true, slug: true, status: true, plan: true },
    });
    const shopMap = new Map(shops.map((s) => [s.id, s]));
    const branches = await prisma.branch.findMany({
      where: { shopId: { in: shopIds }, isActive: true },
      select: { id: true, shopId: true, name: true, isMain: true },
      orderBy: { isMain: "desc" },
    });
    const branchByShop = new Map<string, { id: string; name: string }>();
    for (const branch of branches) {
      if (!branchByShop.has(branch.shopId)) {
        branchByShop.set(branch.shopId, { id: branch.id, name: branch.name });
      }
    }

    const enriched = products.map((p) => {
      const branch = branchByShop.get(p.shopId) || null;
      return {
        ...p,
        shop: shopMap.get(p.shopId) || null,
        primaryImage: p.images.find((img) => img.isPrimary)?.fileUrl || p.images[0]?.fileUrl || "/placeholder-product.png",
        minPrice: p.variants.length > 0 ? Math.min(...p.variants.map((v) => v.price)) : 0,
        maxPrice: p.variants.length > 0 ? Math.max(...p.variants.map((v) => v.price)) : 0,
        defaultVariantId: p.variants[0]?.id || null,
        defaultBranchId: branch?.id || null,
        defaultBranchName: branch?.name || null,
      };
    });

    return NextResponse.json({
      success: true,
      products: enriched,
      total: enriched.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch products";
    console.error("[Marketplace Products Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
