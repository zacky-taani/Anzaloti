import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { CategoryCreateSchema } from "@/lib/catalog";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        subcategories: true,
        attributes: true,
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
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { nameEn, nameSo, parentId, requiresBatchExpiry, attributeSchema } = validation.data;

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
        parentId: parentId || null,
        requiresBatchExpiry: requiresBatchExpiry || false,
        attributeSchema: attributeSchema || null,
      },
      include: { attributes: true },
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
    const msg = error instanceof Error ? error.message : "Failed to create category";
    console.error("[Create Category Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
