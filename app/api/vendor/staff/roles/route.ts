import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";
import { CustomRoleCreateSchema, DEFAULT_ROLE_TEMPLATES, SHOP_PERMISSIONS } from "@/lib/staff";

export const dynamic = "force-dynamic";

const RoleDeleteSchema = z.object({ roleId: z.string().regex(/^[a-f\d]{24}$/i) });
const RoleUpdateSchema = CustomRoleCreateSchema.extend({ roleId: z.string().regex(/^[a-f\d]{24}$/i) });

class AssignedRoleError extends Error {}

export async function GET() {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop ID required" }, { status: 401 });

    const roles = await prisma.shopStaffRole.findMany({
      where: { shopId },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({
      success: true,
      roles,
      templates: DEFAULT_ROLE_TEMPLATES,
      availablePermissions: SHOP_PERMISSIONS,
    });
  } catch (error: unknown) {
    console.error("[Get Roles Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch staff roles." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop ID required" }, { status: 401 });

    const parsed = CustomRoleCreateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }
    const { name, permissions } = parsed.data;
    const existingRole = await prisma.shopStaffRole.findFirst({
      where: { shopId, name: { equals: name, mode: "insensitive" } },
    });
    if (existingRole) return NextResponse.json({ success: false, error: "A role with this name already exists." }, { status: 409 });

    const role = await prisma.shopStaffRole.create({ data: { shopId, name, permissions } });
    return NextResponse.json({
      success: true,
      message: `Custom role "${role.name}" created successfully.`,
      role,
    }, { status: 201 });
  } catch (error: unknown) {
    console.error("[Create Role Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to create custom role." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop ID required" }, { status: 401 });

    const parsed = RoleUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }
    const { roleId, name, permissions } = parsed.data;
    const role = await prisma.shopStaffRole.findFirst({ where: { id: roleId, shopId } });
    if (!role) return NextResponse.json({ success: false, error: "Role not found." }, { status: 404 });

    const duplicate = await prisma.shopStaffRole.findFirst({
      where: { shopId, id: { not: roleId }, name: { equals: name, mode: "insensitive" } },
    });
    if (duplicate) return NextResponse.json({ success: false, error: "A role with this name already exists." }, { status: 409 });

    const updated = await prisma.shopStaffRole.update({ where: { id: role.id }, data: { name, permissions } });
    return NextResponse.json({ success: true, role: updated });
  } catch (error: unknown) {
    console.error("[Update Shop Staff Role Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to update staff role." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop ID required" }, { status: 401 });

    const parsed = RoleDeleteSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }
    const role = await prisma.shopStaffRole.findFirst({ where: { id: parsed.data.roleId, shopId } });
    if (!role) return NextResponse.json({ success: false, error: "Role not found." }, { status: 404 });

    await prisma.$transaction(async (tx) => {
      const assignedCount = await tx.shopStaff.count({ where: { customRoleId: role.id } });
      if (assignedCount > 0) throw new AssignedRoleError("Reassign staff before deleting this role.");
      await tx.shopStaffRole.delete({ where: { id: role.id } });
    });
    return NextResponse.json({ success: true, message: "Role deleted." });
  } catch (error: unknown) {
    if (error instanceof AssignedRoleError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    console.error("[Delete Shop Staff Role Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to delete staff role." }, { status: 500 });
  }
}
