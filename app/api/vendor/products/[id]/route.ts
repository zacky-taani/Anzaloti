import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hasImportantProductEdits, isValidBarcode, ProductUpdateSchema, validateVariantAttributes } from "@/lib/catalog";
import { getAuthorizedSession } from "@/lib/api-auth";
import { getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

function parseAttributes(value: string | null): Record<string, string> | null {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) ||
      Object.values(parsed).some((item) => typeof item !== "string")) return null;
    return parsed as Record<string, string>;
  } catch {
    return null;
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner, UserRole.ShopStaff);
    if ("response" in auth) return auth.response;
    const access = await getVendorAccess(auth.session.user.id);
    if (!access || (!hasVendorPermission(access, "catalog:create") && !hasVendorPermission(access, "catalog:edit"))) {
      return NextResponse.json({ success: false, error: "Catalog access required." }, { status: 403 });
    }
    const shopId = access.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });

    const productId = (await params).id;

    const product = await prisma.product.findUnique({
      where: { id: productId, shopId },
      include: {
        category: true,
        variants: true,
        images: { orderBy: { sortOrder: "asc" } },
        shop: { select: { id: true, name: true, slug: true } },
      },
    });

    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, product });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch product";
    console.error("[Get Product Detail Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner, UserRole.ShopStaff);
    if ("response" in auth) return auth.response;
    const access = await getVendorAccess(auth.session.user.id);
    if (!access || !hasVendorPermission(access, "catalog:edit")) {
      return NextResponse.json({ success: false, error: "Catalog editing permission required." }, { status: 403 });
    }
    const shopId = access.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });

    const productId = (await params).id;
    const bodyResult = ProductUpdateSchema.safeParse(await request.json());
    if (!bodyResult.success) {
      return NextResponse.json({ success: false, error: bodyResult.error.issues[0]?.message || "Invalid product data." }, { status: 400 });
    }
    const body = bodyResult.data;
    if (Object.keys(body).length === 0) {
      return NextResponse.json({ success: false, error: "At least one product field must be provided." }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true, images: true },
    });

    if (!product || product.shopId !== shopId) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }
    if (product.status === "PendingApproval" && product.approvedVersion && product.pendingEditVersion) {
      return NextResponse.json({
        success: false,
        error: "This product already has edits awaiting admin review. You can edit it again after the review is complete.",
      }, { status: 409 });
    }

    const categoryId = body.categoryId ?? product.categoryId;
    const category = await prisma.category.findUnique({ where: { id: categoryId }, include: { attributes: true } });
    if (!category) {
      return NextResponse.json({ success: false, error: "Selected category was not found." }, { status: 400 });
    }

    const variantData = body.variants?.map((variant) => ({
      ...variant,
      sku: variant.sku.trim().toUpperCase(),
      barcode: variant.barcode?.trim() || null,
      compareAtPrice: variant.compareAtPrice ?? null,
      attributes: variant.attributes || {},
    }));
    if (variantData) {
      const currentIds = new Set(product.variants.map((variant) => variant.id));
      const submittedIds = variantData.flatMap((variant) => variant.id ? [variant.id] : []);
      if (new Set(submittedIds).size !== submittedIds.length ||
        submittedIds.some((id) => !currentIds.has(id)) ||
        product.variants.some((variant) => !submittedIds.includes(variant.id))) {
        return NextResponse.json({ success: false, error: "Keep every existing variant and deactivate variants that should no longer be sold." }, { status: 400 });
      }
      const submittedSkus = variantData.map((variant) => variant.sku);
      if (new Set(submittedSkus).size !== submittedSkus.length) {
        return NextResponse.json({ success: false, error: "Variant SKUs must be unique within this product." }, { status: 400 });
      }
      for (const variant of variantData) {
        if (variant.barcode && !isValidBarcode(variant.barcode)) {
          return NextResponse.json({ success: false, error: `Barcode "${variant.barcode}" is not a valid UPC-A or EAN-13 code.` }, { status: 400 });
        }
        const existingSku = await prisma.productVariant.findFirst({ where: { sku: variant.sku } });
        if (existingSku && existingSku.id !== variant.id) {
          const skuProduct = await prisma.product.findUnique({ where: { id: existingSku.productId }, select: { shopId: true } });
          if (skuProduct?.shopId === shopId) {
            return NextResponse.json({ success: false, error: `SKU "${variant.sku}" is already used in this shop.` }, { status: 409 });
          }
        }
      }
    }

    const currentVariants = product.variants.map((variant) => {
      const attributes = parseAttributes(variant.attributes);
      if (!attributes) throw new Error(`Product variant ${variant.id} has invalid attributes JSON.`);
      return {
        id: variant.id,
        sku: variant.sku,
        barcode: variant.barcode,
        price: variant.price,
        compareAtPrice: variant.compareAtPrice,
        attributes,
        isActive: variant.isActive,
      };
    });
    const variantsToValidate = variantData || (body.categoryId ? currentVariants : []);
    for (let index = 0; index < variantsToValidate.length; index++) {
      const attributeError = validateVariantAttributes(variantsToValidate[index].attributes, category.attributes);
      if (attributeError) {
        return NextResponse.json({ success: false, error: `Variant ${index + 1}: ${attributeError}` }, { status: 400 });
      }
    }
    const currentImages = product.images
      .sort((left, right) => left.sortOrder - right.sortOrder)
      .map((image) => image.fileUrl);
    const imagesChanged = body.images !== undefined && JSON.stringify(body.images) !== JSON.stringify(currentImages);
    const imagesToApply = imagesChanged ? body.images : undefined;

    const isImportant = hasImportantProductEdits(
      {
        nameEn: product.nameEn,
        nameSo: product.nameSo,
        descriptionEn: product.descriptionEn,
        descriptionSo: product.descriptionSo,
        condition: product.condition,
        categoryId: product.categoryId,
        variants: currentVariants,
        images: currentImages,
      },
      { ...body, variants: variantData, images: imagesToApply }
    );

    const currentApprovedSnapshot = JSON.stringify({
        nameEn: product.nameEn,
        nameSo: product.nameSo,
        descriptionEn: product.descriptionEn,
        descriptionSo: product.descriptionSo,
        condition: product.condition,
        categoryId: product.categoryId,
        variants: currentVariants,
        images: currentImages,
      });
    const pendingReview = (product.status === "Approved" && isImportant) ||
      (product.status === "PendingApproval" && Boolean(product.approvedVersion));
    if (pendingReview) {
      const pendingEditSnapshot = JSON.stringify({
        ...body,
        ...(variantData ? { variants: variantData } : {}),
        images: imagesToApply,
      });
      const changed = await prisma.product.updateMany({
        where: {
          id: productId,
          status: product.status,
          pendingEditVersion: product.pendingEditVersion,
        },
        data: {
          status: "PendingApproval",
          approvedVersion: product.approvedVersion || currentApprovedSnapshot,
          pendingEditVersion: pendingEditSnapshot,
        },
      });
      if (changed.count !== 1) {
        return NextResponse.json({ success: false, error: "Product changed while you were editing. Refresh and try again." }, { status: 409 });
      }
      const updated = await prisma.product.findUnique({ where: { id: productId }, include: { variants: true, images: true } });
      return NextResponse.json({
        success: true,
        message: "Important edits submitted for re-approval. The previously approved version remains live.",
        product: updated,
        isReapprovalTriggered: true,
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const changed = await tx.product.updateMany({
        where: { id: productId, status: product.status, pendingEditVersion: product.pendingEditVersion },
        data: {
          nameEn: body.nameEn ?? product.nameEn,
          nameSo: body.nameSo ?? product.nameSo,
          descriptionEn: body.descriptionEn !== undefined ? body.descriptionEn : product.descriptionEn,
          descriptionSo: body.descriptionSo !== undefined ? body.descriptionSo : product.descriptionSo,
          condition: body.condition ?? product.condition,
          categoryId,
          status: product.status === "Rejected" ? "PendingApproval" : product.status,
          rejectionReason: product.status === "Rejected" ? null : product.rejectionReason,
        },
      });
      if (changed.count !== 1) throw new Error("Product changed while you were editing. Refresh and try again.");

      if (variantData) {
        for (const variant of variantData) {
          const data = {
            sku: variant.sku,
            barcode: variant.barcode,
            price: variant.price,
            compareAtPrice: variant.compareAtPrice,
            attributes: JSON.stringify(variant.attributes),
            isActive: variant.isActive,
          };
          if (variant.id) {
            const variantChanged = await tx.productVariant.updateMany({ where: { id: variant.id, productId }, data });
            if (variantChanged.count !== 1) throw new Error("Product changed while you were editing. Refresh and try again.");
          } else {
            await tx.productVariant.create({ data: { ...data, productId } });
          }
        }
      }
      if (imagesToApply !== undefined) {
        await tx.productImage.deleteMany({ where: { productId } });
        if (imagesToApply.length > 0) {
          await tx.productImage.createMany({
            data: imagesToApply.map((fileUrl, sortOrder) => ({ productId, fileUrl, sortOrder, isPrimary: sortOrder === 0 })),
          });
        }
      }
      return tx.product.findUnique({ where: { id: productId }, include: { variants: true, images: { orderBy: { sortOrder: "asc" } } } });
    });

    return NextResponse.json({
      success: true,
      message: "Alaabta si guul leh ayaa loo cusbooneysiiyey / Product updated successfully.",
      product: updated,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message.startsWith("Product changed while you were editing.")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    const msg = error instanceof Error ? error.message : "Failed to update product";
    console.error("[Update Product Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner, UserRole.ShopStaff);
    if ("response" in auth) return auth.response;
    const access = await getVendorAccess(auth.session.user.id);
    if (!access || !hasVendorPermission(access, "catalog:edit")) {
      return NextResponse.json({ success: false, error: "Catalog editing permission required." }, { status: 403 });
    }
    const shopId = access.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });

    const productId = (await params).id;
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || product.shopId !== shopId) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    // Cascade delete variants and images, then delete product
    await prisma.$transaction([
      prisma.productImage.deleteMany({ where: { productId } }),
      prisma.productVariant.deleteMany({ where: { productId } }),
      prisma.product.delete({ where: { id: productId } }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Alaabta si guul leh ayaa loo tirtiray / Product deleted successfully.",
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to delete product";
    console.error("[Delete Product Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
