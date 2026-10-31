import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

const StaffUpdateSchema = z.object({
  branchIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).optional(),
  customRoleId: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
  isActive: z.boolean().optional(),
}).strict();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });

    const staffId = (await params).id;
    const parsed = StaffUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const staff = await prisma.shopStaff.findUnique({
      where: { id: staffId },
    });

    if (!staff || staff.shopId !== shopId) {
      return NextResponse.json(
        { success: false, error: "Shaqaalaha lama helin / Staff profile not found" },
        { status: 404 }
      );
    }

    const { branchIds, customRoleId, isActive } = parsed.data;
    if (branchIds) {
      const branches = await prisma.branch.findMany({ where: { id: { in: branchIds }, shopId }, select: { id: true } });
      if (branchIds.length !== new Set(branchIds).size || branches.length !== branchIds.length) {
        return NextResponse.json({ success: false, error: "One or more selected branches are not available in this shop." }, { status: 400 });
      }
    }
    if (customRoleId) {
      const role = await prisma.shopStaffRole.findFirst({ where: { id: customRoleId, shopId } });
      if (!role) return NextResponse.json({ success: false, error: "Selected role does not belong to this shop." }, { status: 400 });
    }

    const updated = await prisma.shopStaff.update({
      where: { id: staffId },
      data: {
        branchIds: branchIds ?? staff.branchIds,
        customRoleId: customRoleId !== undefined ? customRoleId : staff.customRoleId,
        isActive: isActive !== undefined ? isActive : staff.isActive,
      },
      include: { user: true, customRole: true },
    });

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "shop_staff.updated",
      entityType: "ShopStaff",
      entityId: staffId,
      metadata: {
        shopId,
        branchIds: updated.branchIds,
        customRoleId: updated.customRoleId,
        isActive: updated.isActive,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Xogta shaqaalaha si guul leh ayaa loo cusbooneysiiyey / Staff record updated successfully",
      staff: updated,
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Update Staff Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Staff update was applied, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    const msg = error instanceof Error ? error.message : "Failed to update staff";
    console.error("[Update Staff Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });

    const staffId = (await params).id;

    const staff = await prisma.shopStaff.findUnique({
      where: { id: staffId },
    });

    if (!staff || staff.shopId !== shopId) {
      return NextResponse.json(
        { success: false, error: "Shaqaalaha lama helin / Staff profile not found" },
        { status: 404 }
      );
    }

    // Deactivate staff profile
    const deactivated = await prisma.shopStaff.update({
      where: { id: staffId },
      data: { isActive: false, branchIds: [] },
    });

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "shop_staff.deactivated",
      entityType: "ShopStaff",
      entityId: staffId,
      metadata: { shopId },
    });

    return NextResponse.json({
      success: true,
      message: "Ogolaanshaha shaqaalaha waa la joojiyey / Staff access has been revoked successfully.",
      staff: deactivated,
    });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Delete Staff Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Staff access was revoked, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    const msg = error instanceof Error ? error.message : "Failed to revoke staff access";
    console.error("[Delete Staff Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
