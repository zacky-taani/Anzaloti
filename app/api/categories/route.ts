import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { CategoryCreateSchema } from "@/lib/catalog";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        subcategories: true,
        attributes: true,
        _count: {
          select: { products: true },
        },
      },
      orderBy: { nameEn: "asc" },
    });

    return NextResponse.json({
      success: true,
      categories,
      total: categories.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch categories";
    console.error("[Get Categories Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getPlatformStaffSession("catalog:manage_categories");
    if ("response" in auth) return auth.response;

    const body = await request.json();
    const validation = CategoryCreateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { nameEn, nameSo, parentId, requiresBatchExpiry, attributeSchema, attributes, imageUrl } = validation.data;
    if (parentId && !await prisma.category.findUnique({ where: { id: parentId }, select: { id: true } })) {
      return NextResponse.json({ success: false, error: "Parent category not found." }, { status: 404 });
    }

    const slug = validation.data.slug || nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

    const existing = await prisma.category.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Qaybta leh slug-kan '${slug}' mar hore ayaa loo abuuray / Category with slug '${slug}' already exists.` },
        { status: 409 }
      );
    }

    const category = await prisma.category.create({
      data: {
        nameEn,
        nameSo,
        slug,
        imageUrl: imageUrl || null,
        parentId: parentId || null,
        requiresBatchExpiry: requiresBatchExpiry || false,
        attributeSchema: attributeSchema || null,
        attributes: { create: attributes },
      },
      include: { attributes: true },
    });

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "category.created",
      entityType: "Category",
      entityId: category.id,
      metadata: {
        slug: category.slug,
        nameEn: category.nameEn,
        nameSo: category.nameSo,
        parentId: category.parentId,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Qaybta "${category.nameEn}" (${category.nameSo}) si guul leh ayaa loo abuuray / Category created successfully!`,
        category,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Category Audit Error]:", error.cause);
      return NextResponse.json(
        { success: false, error: "Category was created, but its audit event could not be recorded. Contact an administrator." },
        { status: 503 }
      );
    }
    const msg = error instanceof Error ? error.message : "Failed to create category";
    console.error("[Create Category Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
