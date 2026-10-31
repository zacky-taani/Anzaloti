import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { StaffAssignSchema } from "@/lib/staff";
import { UserRole } from "@/types";
import { getAuthorizedSession } from "@/lib/api-auth";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;

    if (!shopId) {
      return NextResponse.json(
        { success: false, error: "Shop ID required" },
        { status: 401 }
      );
    }

    const staffMembers = await prisma.shopStaff.findMany({
      where: { shopId },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true, isActive: true },
        },
        customRole: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Also fetch branches to hydrate branch names
    const branches = await prisma.branch.findMany({
      where: { shopId },
      select: { id: true, name: true, branchCode: true, isMain: true },
    });

    const branchMap = new Map(branches.map((b) => [b.id, b]));

    const hydratedStaff = staffMembers.map((s) => ({
      ...s,
      assignedBranches: s.branchIds.map((bid) => branchMap.get(bid)).filter(Boolean),
    }));

    return NextResponse.json({
      success: true,
      staff: hydratedStaff,
      total: hydratedStaff.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch staff members";
    console.error("[Get Staff Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const body = await request.json();

    const shopId = auth.session.user.shopId;

    if (!shopId) {
      return NextResponse.json(
        { success: false, error: "Shop ID required" },
        { status: 401 }
      );
    }

    const validation = StaffAssignSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email, name, phone, customRoleId, branchIds } = validation.data;
    const normalizedEmail = email.toLowerCase().trim();

    // Verify shop exists
    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
    });

    if (!shop) {
      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }
    if (customRoleId) {
      const role = await prisma.shopStaffRole.findFirst({ where: { id: customRoleId, shopId } });
      if (!role) {
        return NextResponse.json({ success: false, error: "Selected role does not belong to this shop." }, { status: 400 });
      }
    }

    // Verify branches belong to this shop and have a manager assigned per Analysis.md §5.2 Decision #3
    const targetBranches = await prisma.branch.findMany({
      where: {
        id: { in: branchIds },
        shopId,
      },
    });

    if (targetBranches.length !== branchIds.length) {
      return NextResponse.json(
        { success: false, error: "Mid ama in ka badan oo ka mid ah laamaha la doortay ma jiraan / One or more selected branches do not belong to this shop." },
        { status: 400 }
      );
    }

    // Ensure all target branches have a branch manager assigned
    for (const br of targetBranches) {
      if (!br.managerId) {
        // Automatically default branch manager to Shop Owner if unassigned
        await prisma.branch.update({
          where: { id: br.id },
          data: { managerId: shop.ownerId },
        });
      }
    }

    // Find or create User account for this staff member
    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          name,
          phone,
          role: UserRole.ShopStaff,
          shopId,
          isActive: true,
        },
      });
    } else {
      // Update role and shopId if needed
      await prisma.user.update({
        where: { id: user.id },
        data: {
          role: user.role === UserRole.SystemAdmin ? user.role : UserRole.ShopStaff,
          shopId: user.shopId || shopId,
        },
      });
    }

    // Check if staff profile already exists for this shop
    const existingStaff = await prisma.shopStaff.findFirst({
      where: {
        userId: user.id,
        shopId,
      },
    });

    if (existingStaff) {
      // Update existing assignment
      const updated = await prisma.shopStaff.update({
        where: { id: existingStaff.id },
        data: {
          branchIds,
          customRoleId: customRoleId || existingStaff.customRoleId,
          isActive: true,
        },
        include: { user: true, customRole: true },
      });

      await recordAuditEvent({
        actorId: auth.session.user.id,
        actorRole: auth.session.user.role,
        action: "shop_staff.assignment_updated",
        entityType: "ShopStaff",
        entityId: updated.id,
        metadata: { shopId, branchIds, customRoleId: customRoleId || existingStaff.customRoleId },
      });

      return NextResponse.json({
        success: true,
        message: `Shaqaalaha "${user.name || user.email}" xilkiisa iyo laamaha ayaa la cusbooneysiiyey / Staff member branches and role updated successfully.`,
        staff: updated,
      });
    }

    // Create new staff profile
    const newStaff = await prisma.shopStaff.create({
      data: {
        userId: user.id,
        shopId,
        branchIds,
        customRoleId,
        isActive: true,
      },
      include: { user: true, customRole: true },
    });

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "shop_staff.assigned",
      entityType: "ShopStaff",
      entityId: newStaff.id,
      metadata: { shopId, branchIds, customRoleId },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Shaqaale "${name}" si guul leh ayaa loogu xilsaaray laamaha la doortay / Staff member assigned to branches successfully!`,
        staff: newStaff,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Assign Staff Audit Error]:", error.cause);
      return NextResponse.json({ success: false, error: "Staff assignment was applied, but its audit event was not recorded. Do not retry; contact an administrator." }, { status: 503 });
    }
    const msg = error instanceof Error ? error.message : "Failed to assign staff member";
    console.error("[Assign Staff Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
