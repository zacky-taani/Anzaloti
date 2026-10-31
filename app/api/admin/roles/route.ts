import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { PLATFORM_PERMISSIONS, PlatformStaffRoleSchema } from "@/lib/platform-rbac";
import { UserRole } from "@/types";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

const UpdateSchema = PlatformStaffRoleSchema.extend({
  id: z.string().regex(/^[a-f\d]{24}$/i),
}).strict();

export async function GET() {
  try {
    const auth = await getAuthorizedSession(UserRole.SystemAdmin);
    if ("response" in auth) return auth.response;

    const [roles, staff] = await Promise.all([
      prisma.platformStaffRole.findMany({ orderBy: { name: "asc" } }),
      prisma.user.findMany({
        where: { role: UserRole.SystemStaff },
        select: {
          id: true,
          email: true,
          name: true,
          isActive: true,
          platformStaffRoleId: true,
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return NextResponse.json({ success: true, roles, staff, availablePermissions: PLATFORM_PERMISSIONS });
  } catch (error: unknown) {
    console.error("[Platform Staff Roles GET Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load platform staff roles." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.SystemAdmin);
    if ("response" in auth) return auth.response;
    const parsed = PlatformStaffRoleSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }
    const role = await prisma.platformStaffRole.create({ data: parsed.data });
    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "platform_staff_role.created",
      entityType: "PlatformStaffRole",
      entityId: role.id,
      metadata: { name: role.name, permissions: role.permissions },
    });
    return NextResponse.json({ success: true, role }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Platform Staff Role Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Platform role was created, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json({ success: false, error: "A platform staff role with this name already exists." }, { status: 409 });
    }
    console.error("[Platform Staff Role Create Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to create platform staff role." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.SystemAdmin);
    if ("response" in auth) return auth.response;
    const parsed = UpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { id, ...data } = parsed.data;
    const previousRole = await prisma.platformStaffRole.findUnique({ where: { id } });
    if (!previousRole) return NextResponse.json({ success: false, error: "Platform staff role not found." }, { status: 404 });
    const role = await prisma.platformStaffRole.update({ where: { id }, data });
    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "platform_staff_role.updated",
      entityType: "PlatformStaffRole",
      entityId: role.id,
      metadata: {
        previousName: previousRole.name,
        name: role.name,
        previousPermissions: previousRole.permissions,
        permissions: role.permissions,
      },
    });
    return NextResponse.json({ success: true, role });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Platform Staff Role Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Platform role was updated, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") {
      return NextResponse.json({ success: false, error: "Platform staff role not found." }, { status: 404 });
    }
    console.error("[Platform Staff Role Update Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to update platform staff role." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.SystemAdmin);
    if ("response" in auth) return auth.response;
    const parsed = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }).strict().safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Valid role ID is required." }, { status: 400 });
    }
    const assignedStaff = await prisma.user.count({ where: { platformStaffRoleId: parsed.data.id } });
    if (assignedStaff > 0) {
      return NextResponse.json({ success: false, error: "Reassign staff members before deleting this role." }, { status: 409 });
    }
    const role = await prisma.platformStaffRole.findUnique({ where: { id: parsed.data.id } });
    if (!role) return NextResponse.json({ success: false, error: "Platform staff role not found." }, { status: 404 });
    await prisma.platformStaffRole.delete({ where: { id: parsed.data.id } });
    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "platform_staff_role.deleted",
      entityType: "PlatformStaffRole",
      entityId: role.id,
      metadata: { name: role.name, permissions: role.permissions },
    });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Platform Staff Role Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Platform role was deleted, but its audit event was not recorded. Contact an administrator." }, { status: 503 });
    }
    if (error && typeof error === "object" && "code" in error && error.code === "P2025") {
      return NextResponse.json({ success: false, error: "Platform staff role not found." }, { status: 404 });
    }
    console.error("[Platform Staff Role Delete Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to delete platform staff role." }, { status: 500 });
  }
}
