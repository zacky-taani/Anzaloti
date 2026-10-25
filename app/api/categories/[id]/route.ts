import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const category = await prisma.category.findUnique({
      where: { id: params.id },
      include: { attributes: true, subcategories: true },
    });
    if (!category) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, category });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch category";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getPlatformStaffSession("catalog:manage_categories");
    if ("response" in auth) return auth.response;

    const body = await request.json();
    const { nameEn, nameSo, parentId, requiresBatchExpiry, attributes } = body;
    const existing = await prisma.category.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    const updated = await prisma.category.update({
      where: { id: params.id },
      data: {
        nameEn: nameEn ?? existing.nameEn,
        nameSo: nameSo ?? existing.nameSo,
        parentId: parentId !== undefined ? (parentId || null) : existing.parentId,
        requiresBatchExpiry: requiresBatchExpiry ?? existing.requiresBatchExpiry,
      },
    });
    if (Array.isArray(attributes)) {
      await prisma.categoryAttribute.deleteMany({ where: { categoryId: params.id } });
      if (attributes.length > 0) {
        await prisma.categoryAttribute.createMany({
          data: attributes.map((a: any) => ({
            categoryId: params.id,
            key: a.key, labelEn: a.labelEn, labelSo: a.labelSo,
            type: a.type, required: a.required ?? false, options: a.options ?? [],
          })),
        });
      }
    }
    const withAttrs = await prisma.category.findUnique({ where: { id: params.id }, include: { attributes: true } });
    return NextResponse.json({ success: true, message: `Category updated successfully.`, category: withAttrs });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to update category";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getPlatformStaffSession("catalog:manage_categories");
    if ("response" in auth) return auth.response;

    const existing = await prisma.category.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    await prisma.category.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true, message: `Category deleted.` });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to delete category";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}