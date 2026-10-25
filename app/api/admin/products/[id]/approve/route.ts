import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export const dynamic = "force-dynamic";

const ProductSnapshotSchema = z.object({
  nameEn: z.string().optional(),
  nameSo: z.string().optional(),
  descriptionEn: z.string().nullable().optional(),
  descriptionSo: z.string().nullable().optional(),
  condition: z.string().optional(),
  categoryId: z.string().optional(),
}).passthrough();

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getPlatformStaffSession("catalog:approve_products");
    if ("response" in auth) return auth.response;

    const productId = params.id;

    const product = await prisma.product.findUnique({
      where: { id: productId },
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

    const updateData: {
      status: string;
      rejectionReason: null;
      nameEn?: string;
      nameSo?: string;
      descriptionEn?: string | null;
      descriptionSo?: string | null;
      condition?: string;
      categoryId?: string;
      pendingEditVersion?: null;
      approvedVersion: string;
    } = {
      status: "Approved",
      rejectionReason: null,
      approvedVersion: JSON.stringify({
        nameEn: product.nameEn,
        nameSo: product.nameSo,
        descriptionEn: product.descriptionEn,
        descriptionSo: product.descriptionSo,
        condition: product.condition,
        categoryId: product.categoryId,
      }),
    };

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
      const parsed = ProductSnapshotSchema.safeParse(decoded);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, error: "Pending product edits are invalid and require correction." },
          { status: 409 }
        );
      }
      const edits = parsed.data;
      updateData.nameEn = edits.nameEn ?? product.nameEn;
      updateData.nameSo = edits.nameSo ?? product.nameSo;
      updateData.descriptionEn = edits.descriptionEn !== undefined ? edits.descriptionEn : product.descriptionEn;
      updateData.descriptionSo = edits.descriptionSo !== undefined ? edits.descriptionSo : product.descriptionSo;
      updateData.condition = edits.condition ?? product.condition;
      updateData.categoryId = edits.categoryId ?? product.categoryId;
      updateData.pendingEditVersion = null;
    }

    const changed = await prisma.product.updateMany({
      where: {
        id: product.id,
        status: "PendingApproval",
        pendingEditVersion: product.pendingEditVersion,
      },
      data: updateData,
    });
    if (changed.count !== 1) {
      return NextResponse.json({ success: false, error: "Product approval state changed. Refresh and try again." }, { status: 409 });
    }
    const updated = await prisma.product.findUnique({ where: { id: productId } });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Approved product could not be reloaded." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Alaabta "${updated.nameEn}" si rasmi ah ayaa loo ansixiyey / Product approved and published.`,
      product: updated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to approve product";
    console.error("[Admin Approve Product Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
