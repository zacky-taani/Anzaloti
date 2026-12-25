import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ProductCreateSchema, generateVariantSku, isValidBarcode, validateVariantAttributes } from "@/lib/catalog";
import { getAuthorizedSession } from "@/lib/api-auth";
import { getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner, UserRole.ShopStaff);
    if ("response" in auth) return auth.response;
    const access = await getVendorAccess(auth.session.user.id);
    if (!access || (!hasVendorPermission(access, "catalog:create") && !hasVendorPermission(access, "catalog:edit"))) {
      return NextResponse.json({ success: false, error: "Catalog access required." }, { status: 403 });
    }
    const shopId = access.shopId;

    if (!shopId) {
      return NextResponse.json(
        { success: false, error: "Shop ID required or vendor must be logged in" },
        { status: 401 }
      );
    }

    const products = await prisma.product.findMany({
      where: { shopId },
      include: {
        category: { select: { id: true, nameEn: true, nameSo: true, slug: true } },
        variants: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      products,
      total: products.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch products";
    console.error("[Get Products Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner, UserRole.ShopStaff);
    if ("response" in auth) return auth.response;
    const access = await getVendorAccess(auth.session.user.id);
    if (!access || !hasVendorPermission(access, "catalog:create")) {
      return NextResponse.json({ success: false, error: "Catalog creation permission required." }, { status: 403 });
    }
    const body = await request.json();

    const shopId = access.shopId;

    if (!shopId) {
      return NextResponse.json(
        { success: false, error: "Dukaanka lama aqoonsan / Shop identification required" },
        { status: 401 }
      );
    }

    const validation = ProductCreateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
    });

    if (!shop) {
      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }

    // Verify shop status per Analysis.md §4.2: Only Approved shops can publish new products
    if (shop.status !== "Approved") {
      return NextResponse.json(
        {
          success: false,
          error: "Dukaankaagu waa inuu marka hore noqdaa mid la ansixiyey / Shop must be in 'Approved' status to create products.",
        },
        { status: 403 }
      );
    }

    const data = validation.data;

    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
      include: { attributes: true },
    });

    if (!category) {
      return NextResponse.json({ success: false, error: "Qaybta alaabta lama helin / Category not found" }, { status: 404 });
    }
    for (let index = 0; index < data.variants.length; index++) {
      const attributeError = validateVariantAttributes(data.variants[index].attributes, category.attributes);
      if (attributeError) {
        return NextResponse.json({ success: false, error: `Variant ${index + 1}: ${attributeError}` }, { status: 400 });
      }
    }

    const productCount = await prisma.product.count({ where: { shopId } });

    // Validate and auto-generate SKUs for variants
    const processedVariants = [];
    for (let i = 0; i < data.variants.length; i++) {
      const v = data.variants[i];

      // Validate barcode if provided
      if (v.barcode && !isValidBarcode(v.barcode)) {
        return NextResponse.json(
          { success: false, error: `Barcode '${v.barcode}' ma ahan mid sax ah (EAN-13/UPC-A) / Invalid barcode format.` },
          { status: 400 }
        );
      }

      // Generate SKU if not explicitly provided
      const sku = v.sku?.trim().toUpperCase() || generateVariantSku(shop.slug, category.slug, productCount + 1, i);

      // Verify SKU uniqueness within shop
      const existingSku = await prisma.productVariant.findFirst({
        where: {
          product: { shopId },
          sku,
        },
      });

      if (existingSku) {
        return NextResponse.json(
          { success: false, error: `SKU '${sku}' mar hore ayaa loo isticmaalay dukaankan / SKU '${sku}' is already in use for this shop.` },
          { status: 409 }
        );
      }

      processedVariants.push({
        sku,
        barcode: v.barcode || null,
        price: v.price,
        compareAtPrice: v.compareAtPrice || null,
        attributes: v.attributes ? JSON.stringify(v.attributes) : null,
        isActive: v.isActive ?? true,
      });
    }

    // Create product in 'PendingApproval' state per Analysis.md §4.3
    const product = await prisma.product.create({
      data: {
        shopId,
        categoryId: data.categoryId,
        nameEn: data.nameEn,
        nameSo: data.nameSo,
        slug: `${data.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now().toString(36)}`,
        descriptionEn: data.descriptionEn || null,
        descriptionSo: data.descriptionSo || null,
        condition: data.condition || "New",
        status: "PendingApproval",
        variants: {
          create: processedVariants,
        },
        images: {
          create: data.images.map((url, idx) => ({
            fileUrl: url,
            isPrimary: idx === 0,
            sortOrder: idx,
          })),
        },
      },
      include: {
        category: true,
        variants: true,
        images: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Alaabta "${product.nameEn}" (${product.nameSo}) si guul leh ayaa loo gudbiyey si loo ansixiyo / Product submitted for Admin review.`,
        product,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create product";
    console.error("[Create Product Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
