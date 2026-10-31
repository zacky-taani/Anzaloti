import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { ProductUpdateSchema } from "@/lib/catalog";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getPlatformStaffSession("catalog:approve_products");
    if ("response" in auth) return auth.response;

    const productId = (await params).id;

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true, images: { orderBy: { sortOrder: "asc" } } },
    });

    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    if (product.status !== "PendingApproval") {
      return NextResponse.json(
        { success: false, error: "Product is not awaiting approval." },
        { status: 409 }
      );
    }

    const attributesForSnapshot = product.variants.map((variant) => {
      let attributes: unknown = {};
      if (variant.attributes) {
        try {
          attributes = JSON.parse(variant.attributes);
        } catch {
          attributes = null;
        }
      }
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
    const currentApprovedVersion = JSON.stringify({
        nameEn: product.nameEn,
        nameSo: product.nameSo,
        descriptionEn: product.descriptionEn,
        descriptionSo: product.descriptionSo,
        condition: product.condition,
        categoryId: product.categoryId,
        variants: attributesForSnapshot,
        images: product.images.map((image) => image.fileUrl),
      });

    let edits: ReturnType<typeof ProductUpdateSchema.parse> | null = null;
    if (product.pendingEditVersion) {
      let decoded: unknown;
      try {
        decoded = JSON.parse(product.pendingEditVersion);
      } catch {
        return NextResponse.json(
          { success: false, error: "Pending product edits are invalid and require correction." },
          { status: 409 }
        );
      }
      const parsed = ProductUpdateSchema.safeParse(decoded);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: "Pending product edits are invalid and require correction." },
          { status: 409 }
        );
      }
      edits = parsed.data;
      if (edits.variants) {
        const submittedIds = edits.variants.flatMap((variant) => variant.id ? [variant.id] : []);
        if (new Set(submittedIds).size !== submittedIds.length ||
          submittedIds.some((id) => !product.variants.some((variant) => variant.id === id)) ||
          product.variants.some((variant) => !submittedIds.includes(variant.id))) {
          return NextResponse.json({ success: false, error: "Pending variant edits do not match the product's current variants." }, { status: 409 });
        }
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const changed = await tx.product.updateMany({
        where: { id: product.id, status: "PendingApproval", pendingEditVersion: product.pendingEditVersion },
        data: {
          status: "Approved",
          rejectionReason: null,
          approvedVersion: currentApprovedVersion,
          pendingEditVersion: null,
          ...(edits?.nameEn !== undefined ? { nameEn: edits.nameEn } : {}),
          ...(edits?.nameSo !== undefined ? { nameSo: edits.nameSo } : {}),
          ...(edits?.descriptionEn !== undefined ? { descriptionEn: edits.descriptionEn } : {}),
          ...(edits?.descriptionSo !== undefined ? { descriptionSo: edits.descriptionSo } : {}),
          ...(edits?.condition !== undefined ? { condition: edits.condition } : {}),
          ...(edits?.categoryId !== undefined ? { categoryId: edits.categoryId } : {}),
        },
      });
      if (changed.count !== 1) return null;

      if (edits?.variants) {
        for (const variant of edits.variants) {
          const data = {
            sku: variant.sku.trim().toUpperCase(),
            barcode: variant.barcode?.trim() || null,
            price: variant.price,
            compareAtPrice: variant.compareAtPrice ?? null,
            attributes: JSON.stringify(variant.attributes || {}),
            isActive: variant.isActive,
          };
          if (variant.id) {
            const result = await tx.productVariant.updateMany({ where: { id: variant.id, productId }, data });
            if (result.count !== 1) throw new Error("Product variant changed during approval.");
          } else {
            await tx.productVariant.create({ data: { ...data, productId } });
          }
        }
      }
      if (edits?.images !== undefined) {
        await tx.productImage.deleteMany({ where: { productId } });
        if (edits.images.length > 0) {
          await tx.productImage.createMany({
            data: edits.images.map((fileUrl, sortOrder) => ({ productId, fileUrl, sortOrder, isPrimary: sortOrder === 0 })),
          });
        }
      }
      const approved = await tx.product.findUnique({
        where: { id: productId },
        include: { variants: true, images: { orderBy: { sortOrder: "asc" } } },
      });
      if (!approved) return null;
      const approvedVersion = JSON.stringify({
        nameEn: approved.nameEn,
        nameSo: approved.nameSo,
        descriptionEn: approved.descriptionEn,
        descriptionSo: approved.descriptionSo,
        condition: approved.condition,
        categoryId: approved.categoryId,
        variants: approved.variants.map((variant) => {
          let attributes: unknown = {};
          if (variant.attributes) {
            try {
              attributes = JSON.parse(variant.attributes);
            } catch {
              attributes = null;
            }
          }
          return {
            id: variant.id,
            sku: variant.sku,
            barcode: variant.barcode,
            price: variant.price,
            compareAtPrice: variant.compareAtPrice,
            attributes,
            isActive: variant.isActive,
          };
        }),
        images: approved.images.map((image) => image.fileUrl),
      });
      await tx.product.update({ where: { id: productId }, data: { approvedVersion } });
      return tx.product.findUnique({ where: { id: productId }, include: { variants: true, images: { orderBy: { sortOrder: "asc" } } } });
    });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Product approval state changed. Refresh and try again." }, { status: 409 });
    }
    if (!updated) {
      return NextResponse.json({ success: false, error: "Approved product could not be reloaded." }, { status: 500 });
    }

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "product.approved",
      entityType: "Product",
      entityId: productId,
      metadata: { shopId: updated.shopId, nameEn: updated.nameEn },
    });

    return NextResponse.json({
      success: true,
      message: `Alaabta "${updated.nameEn}" si rasmi ah ayaa loo ansixiyey / Product approved and published.`,
      product: updated,
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Admin Approve Product Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Product approval was applied, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    const msg = error instanceof Error ? error.message : "Failed to approve product";
    console.error("[Admin Approve Product Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
