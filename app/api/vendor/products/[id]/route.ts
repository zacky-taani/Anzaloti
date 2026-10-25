import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hasImportantProductEdits } from "@/lib/catalog";
import { getAuthorizedSession } from "@/lib/api-auth";
import { getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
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

    const productId = params.id;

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
  { params }: { params: { id: string } }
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

    const productId = params.id;
    const body = await request.json();

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true, images: true },
    });

    if (!product || product.shopId !== shopId) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    const isImportant = hasImportantProductEdits(
      {
        nameEn: product.nameEn,
        nameSo: product.nameSo,
        descriptionEn: product.descriptionEn,
        descriptionSo: product.descriptionSo,
        condition: product.condition,
        categoryId: product.categoryId,
      },
      body
    );

    // If product is Approved and an important edit is submitted:
    // Analysis.md §4.3:
    // 1. Snapshot approved version in approvedVersion if not already snapshotted
    // 2. Put status to 'PendingApproval'
    // 3. Store pending edit in pendingEditVersion
    // 4. The previously approved version remains live
    if (product.status === "Approved" && isImportant) {
      const currentApprovedSnapshot = JSON.stringify({
        nameEn: product.nameEn,
        nameSo: product.nameSo,
        descriptionEn: product.descriptionEn,
        descriptionSo: product.descriptionSo,
        condition: product.condition,
        categoryId: product.categoryId,
      });

      const pendingEditSnapshot = JSON.stringify(body);

      const updated = await prisma.product.update({
        where: { id: productId },
        data: {
          status: "PendingApproval",
          approvedVersion: product.approvedVersion || currentApprovedSnapshot,
          pendingEditVersion: pendingEditSnapshot,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Wax ka beddelka muhiimka ah waxaa loo diray dib-u-eegis (Admin Approval). Noocii hore ee la ansixiyey wuxuu ahaanayaa mid muuqda / Important edits submitted for re-approval. The previously approved version remains live.",
        product: updated,
        isReapprovalTriggered: true,
      });
    }

    // Direct update for non-important fields or if product is already in PendingApproval/Rejected
    const updated = await prisma.product.update({
      where: { id: productId },
      data: {
        nameEn: body.nameEn ?? product.nameEn,
        nameSo: body.nameSo ?? product.nameSo,
        descriptionEn: body.descriptionEn !== undefined ? body.descriptionEn : product.descriptionEn,
        descriptionSo: body.descriptionSo !== undefined ? body.descriptionSo : product.descriptionSo,
        condition: body.condition ?? product.condition,
        categoryId: body.categoryId ?? product.categoryId,
        status: product.status === "Rejected" ? "PendingApproval" : product.status,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Alaabta si guul leh ayaa loo cusbooneysiiyey / Product updated successfully.",
      product: updated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to update product";
    console.error("[Update Product Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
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

    const productId = params.id;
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
