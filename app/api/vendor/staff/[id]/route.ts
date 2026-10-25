import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

const StaffUpdateSchema = z.object({
  branchIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).optional(),
  customRoleId: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
  isActive: z.boolean().optional(),
}).strict();

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });

    const staffId = params.id;
    const parsed = StaffUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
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

    return NextResponse.json({
      success: true,
      message: "Xogta shaqaalaha si guul leh ayaa loo cusbooneysiiyey / Staff record updated successfully",
      staff: updated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to update staff";
    console.error("[Update Staff Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });

    const staffId = params.id;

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

    return NextResponse.json({
      success: true,
      message: "Ogolaanshaha shaqaalaha waa la joojiyey / Staff access has been revoked successfully.",
      staff: deactivated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to revoke staff access";
    console.error("[Delete Staff Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
