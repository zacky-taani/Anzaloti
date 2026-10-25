import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  StockLevelCreateSchema,
  RestockCreateSchema,
  restockVariant,
  getLowStockItems,
} from "@/lib/inventory";
import { canAccessVendorBranch, getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";

// GET /api/vendor/inventory — list stock levels for the vendor's shop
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
      include: { branches: true, products: { include: { variants: true } } },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get("branchId");
    const lowStockOnly = searchParams.get("lowStock") === "true";

    // Get stock levels for the shop's branches
    if (branchId && !canAccessVendorBranch(access, branchId)) {
      return NextResponse.json({ error: "Branch not found" }, { status: 404 });
    }
    const branchIds = branchId ? [branchId] : access.branchIds;

    const stockLevels = await prisma.stockLevel.findMany({
      where: {
        branchId: { in: branchIds },
      },
      orderBy: { updatedAt: "desc" },
    });

    // Enrich with variant and branch data
    const enrichedLevels = [];
    for (const sl of stockLevels) {
      if (lowStockOnly && sl.quantity > sl.lowStockThreshold) continue;

      const variant = shop.products
        .flatMap((p) => p.variants.map((v) => ({ ...v, productName: p.nameEn, productId: p.id })))
        .find((v) => v.id === sl.productVariantId);

      const branch = shop.branches.find((b) => b.id === sl.branchId);

      enrichedLevels.push({
        ...sl,
        variant: variant
          ? {
              id: variant.id,
              sku: variant.sku,
              price: variant.price,
              productId: variant.productId,
              productName: variant.productName,
            }
          : null,
        branch: branch
          ? { id: branch.id, name: branch.name, branchCode: branch.branchCode }
          : null,
      });
    }

    return NextResponse.json({
      stockLevels: enrichedLevels,
      totalItems: enrichedLevels.length,
      lowStockCount: enrichedLevels.filter(
        (sl) => sl.quantity <= sl.lowStockThreshold
      ).length,
    });
  } catch (error: any) {
    console.error("[Inventory GET]", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch inventory" },
      { status: 500 }
    );
  }
}

// POST /api/vendor/inventory — create stock level or restock
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const access = await getVendorAccess(session.user.id);
    if (!access) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const shop = await prisma.shop.findFirst({
      where: { id: access.shopId },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    const body = await request.json();
    const { action } = body;

    if (action === "restock") {
      if (!hasVendorPermission(access, "inventory:restock")) {
        return NextResponse.json({ error: "Inventory restock permission required." }, { status: 403 });
      }
      // Restock an existing variant
      const parsed = RestockCreateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Validation failed", details: parsed.error.flatten() },
          { status: 400 }
        );
      }

      // Verify branch belongs to shop
      const branch = await prisma.branch.findFirst({
        where: { id: parsed.data.branchId, shopId: shop.id },
      });
      if (!branch || !canAccessVendorBranch(access, parsed.data.branchId)) {
        return NextResponse.json({ error: "Branch not found or not owned by your shop" }, { status: 404 });
      }
      const variant = await prisma.productVariant.findFirst({
        where: { id: parsed.data.productVariantId, product: { shopId: shop.id } },
        select: { id: true },
      });
      if (!variant) return NextResponse.json({ error: "Product variant not found in this shop." }, { status: 404 });

      const result = await restockVariant(
        parsed.data.productVariantId,
        parsed.data.branchId,
        shop.id,
        parsed.data.quantity,
        access.userId,
        parsed.data.supplier,
        parsed.data.notes
      );

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json({ message: "Restock successful" }, { status: 201 });
    } else {
      if (!hasVendorPermission(access, "inventory:adjust")) {
        return NextResponse.json({ error: "Inventory adjustment permission required." }, { status: 403 });
      }
      // Create / initialize stock level
      const parsed = StockLevelCreateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Validation failed", details: parsed.error.flatten() },
          { status: 400 }
        );
      }

      // Verify branch belongs to shop
      const branch = await prisma.branch.findFirst({
        where: { id: parsed.data.branchId, shopId: shop.id },
      });
      if (!branch || !canAccessVendorBranch(access, parsed.data.branchId)) {
        return NextResponse.json({ error: "Branch not found or not owned by your shop" }, { status: 404 });
      }
      const variant = await prisma.productVariant.findFirst({
        where: { id: parsed.data.productVariantId, product: { shopId: shop.id } },
        select: { id: true },
      });
      if (!variant) return NextResponse.json({ error: "Product variant not found in this shop." }, { status: 404 });

      // Check if stock level already exists
      const existing = await prisma.stockLevel.findUnique({
        where: {
          productVariantId_branchId: {
            productVariantId: parsed.data.productVariantId,
            branchId: parsed.data.branchId,
          },
        },
      });

      if (existing) {
        // Update existing stock level
        const updated = await prisma.stockLevel.update({
          where: {
            productVariantId_branchId: {
              productVariantId: parsed.data.productVariantId,
              branchId: parsed.data.branchId,
            },
          },
          data: {
            quantity: parsed.data.quantity,
            lowStockThreshold: parsed.data.lowStockThreshold,
            allowBackorders: parsed.data.allowBackorders,
          },
        });

        return NextResponse.json({
          message: "Stock level updated",
          stockLevel: updated,
        });
      }

      const stockLevel = await prisma.stockLevel.create({
        data: {
          productVariantId: parsed.data.productVariantId,
          branchId: parsed.data.branchId,
          quantity: parsed.data.quantity,
          lowStockThreshold: parsed.data.lowStockThreshold,
          allowBackorders: parsed.data.allowBackorders,
        },
      });

      // Write initial stock movement
      await prisma.stockMovement.create({
        data: {
          productVariantId: parsed.data.productVariantId,
          branchId: parsed.data.branchId,
          movementType: "Restock",
          quantityBefore: 0,
          quantityAfter: parsed.data.quantity,
          delta: parsed.data.quantity,
          actorId: access.userId,
          reason: "Initial stock level setup",
        },
      });

      return NextResponse.json(
        { message: "Stock level created", stockLevel },
        { status: 201 }
      );
    }
  } catch (error: any) {
    console.error("[Inventory POST]", error);
    return NextResponse.json(
      { error: error.message || "Failed to update inventory" },
      { status: 500 }
    );
  }
}
