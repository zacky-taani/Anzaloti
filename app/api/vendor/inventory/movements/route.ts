import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessVendorBranch, getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";

// GET /api/vendor/inventory/movements — list stock movement history
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const access = await getVendorAccess(session.user.id);
    if (!access || !hasVendorPermission(access, "inventory:view")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const shop = await prisma.shop.findFirst({
      where: { id: access.shopId },
      include: { branches: true },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get("branchId");
    const variantId = searchParams.get("variantId");
    const movementType = searchParams.get("type");
    const page = Number(searchParams.get("page") || "1");
    const requestedLimit = Number(searchParams.get("limit") || "50");
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(requestedLimit) || requestedLimit < 1) {
      return NextResponse.json({ error: "Page and limit must be positive integers." }, { status: 400 });
    }
    const limit = Math.min(requestedLimit, 100);

    if (branchId && !canAccessVendorBranch(access, branchId)) {
      return NextResponse.json({ error: "Branch not found" }, { status: 404 });
    }
    const branchIds = branchId ? [branchId] : access.branchIds;
    const variants = await prisma.productVariant.findMany({
      where: { product: { shopId: shop.id }, ...(variantId ? { id: variantId } : {}) },
      select: { id: true },
    });
    if (variantId && variants.length === 0) {
      return NextResponse.json({ error: "Product variant not found in this shop." }, { status: 404 });
    }

    const where: any = {
      branchId: { in: branchIds },
      productVariantId: { in: variants.map((variant) => variant.id) },
    };

    if (movementType) where.movementType = movementType;

    const [movements, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.stockMovement.count({ where }),
    ]);

    return NextResponse.json({
      movements,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("[Movements GET]", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch movements" },
      { status: 500 }
    );
  }
}
