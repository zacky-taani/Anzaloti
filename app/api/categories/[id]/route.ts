import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { CategoryUpdateSchema } from "@/lib/catalog";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;
    const category = await prisma.category.findUnique({
      where: { id },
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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;
    const auth = await getPlatformStaffSession("catalog:manage_categories");
    if ("response" in auth) return auth.response;

    const parsed = CategoryUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0]?.message || "Invalid category data." }, { status: 400 });
    }
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });

    if (parsed.data.parentId !== undefined && parsed.data.parentId !== null) {
      let ancestorId: string | null = parsed.data.parentId;
      const visited = new Set<string>();
      while (ancestorId) {
        if (ancestorId === id) {
          return NextResponse.json({ success: false, error: "A category cannot be nested beneath itself or one of its descendants." }, { status: 400 });
        }
        if (visited.has(ancestorId)) {
          return NextResponse.json({ success: false, error: "The existing category hierarchy contains a cycle and requires correction." }, { status: 409 });
        }
        visited.add(ancestorId);
        const parent: { id: string; parentId: string | null } | null = await prisma.category.findUnique({
          where: { id: ancestorId },
          select: { id: true, parentId: true },
        });
        if (!parent) return NextResponse.json({ success: false, error: "Parent category not found." }, { status: 404 });
        ancestorId = parent.parentId;
      }
    }
    const category = await prisma.$transaction(async (tx) => {
      await tx.category.update({
        where: { id },
        data: {
          ...(parsed.data.nameEn !== undefined ? { nameEn: parsed.data.nameEn } : {}),
          ...(parsed.data.nameSo !== undefined ? { nameSo: parsed.data.nameSo } : {}),
          ...(parsed.data.parentId !== undefined ? { parentId: parsed.data.parentId } : {}),
          ...(parsed.data.requiresBatchExpiry !== undefined ? { requiresBatchExpiry: parsed.data.requiresBatchExpiry } : {}),
        },
      });
      if (parsed.data.attributes !== undefined) {
        await tx.categoryAttribute.deleteMany({ where: { categoryId: id } });
        if (parsed.data.attributes.length > 0) {
          await tx.categoryAttribute.createMany({
            data: parsed.data.attributes.map((attribute) => ({ ...attribute, categoryId: id })),
          });
        }
      }
      return tx.category.findUnique({ where: { id }, include: { attributes: true } });
    });

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "category.updated",
      entityType: "Category",
      entityId: id,
      metadata: {
        updates: parsed.data,
      },
    });

    return NextResponse.json({ success: true, message: "Category updated successfully.", category });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Category Audit Error]:", error.cause);
      return NextResponse.json(
        { success: false, error: "Category was updated, but its audit event could not be recorded. Contact an administrator." },
        { status: 503 }
      );
    }
    const msg = error instanceof Error ? error.message : "Failed to update category";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;
    const auth = await getPlatformStaffSession("catalog:manage_categories");
    if ("response" in auth) return auth.response;

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    const [products, children] = await Promise.all([
      prisma.product.count({ where: { categoryId: id } }),
      prisma.category.count({ where: { parentId: id } }),
    ]);
    if (products > 0 || children > 0) {
      return NextResponse.json({ success: false, error: "Move this category's products and subcategories before deleting it." }, { status: 409 });
    }
    await prisma.category.delete({ where: { id } });

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "category.deleted",
      entityType: "Category",
      entityId: id,
      metadata: {
        nameEn: existing.nameEn,
        nameSo: existing.nameSo,
        slug: existing.slug,
      },
    });

    return NextResponse.json({ success: true, message: `Category deleted.` });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Category Audit Error]:", error.cause);
      return NextResponse.json(
        { success: false, error: "Category was deleted, but its audit event could not be recorded. Contact an administrator." },
        { status: 503 }
      );
    }
    const msg = error instanceof Error ? error.message : "Failed to delete category";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}