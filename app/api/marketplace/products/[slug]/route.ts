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

    const publicProductFilter = {
      OR: [
        { status: "Approved" },
        { status: "PendingApproval", approvedVersion: { not: null } },
      ],
      shop: { status: "Approved" },
    };
    let product = null;

    if (/^[a-fA-F0-9]{24}$/.test(slug)) {
      product = await prisma.product.findFirst({
        where: { id: slug, ...publicProductFilter },
        include: {
          category: true,
          variants: { where: { isActive: true } },
          images: { orderBy: { sortOrder: "asc" } },
        },
      });
    }

    if (!product) {
      product = await prisma.product.findFirst({
        where: {
          ...publicProductFilter,
          slug,
        },
        include: {
          category: true,
          variants: { where: { isActive: true } },
          images: { orderBy: { sortOrder: "asc" } },
        },
      });
    }

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Badeecada lama helin / Product not found" },
        { status: 404 }
      );
    }

    // Get shop information
    const shop = await prisma.shop.findUnique({
      where: { id: product.shopId },
      include: {
        branches: { where: { isActive: true } },
      },
    });

    // Evaluate trust badges
    const badges = shop
      ? evaluateTrustBadges({
          status: shop.status,
        })
      : null;

    // Fetch stock levels across active branches for this product's variants
    const variantIds = product.variants.map((v) => v.id);
    const stockLevels = await prisma.stockLevel.findMany({
      where: { productVariantId: { in: variantIds } },
    });

    return NextResponse.json({
      success: true,
      product: {
        ...product,
        shop: shop
          ? {
              id: shop.id,
              name: shop.name,
              slug: shop.slug,
              description: shop.description,
              plan: shop.plan,
              status: shop.status,
              badges,
              branches: shop.branches,
            }
          : null,
        stockLevels,
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch product";
    console.error("[Get Product Detail Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
