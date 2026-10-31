import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { BranchUpdateSchema } from "@/lib/branches";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });

    const branchId = (await params).id;

    const branch = await prisma.branch.findUnique({
      where: { id: branchId },
      include: {
        shop: {
          select: { id: true, name: true, slug: true, plan: true, ownerId: true },
        },
      },
    });

    if (!branch) {
      return NextResponse.json(
        { success: false, error: "Laanta lama helin / Branch not found" },
        { status: 404 }
      );
    }
    if (branch.shopId !== shopId) {
      return NextResponse.json({ success: false, error: "Branch not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, branch });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch branch";
    console.error("[Get Single Branch Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;
    if (!shopId) return NextResponse.json({ success: false, error: "Shop not found for this account" }, { status: 403 });

    const branchId = (await params).id;
    const body = await request.json();

    const validation = BranchUpdateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const branch = await prisma.branch.findUnique({
      where: { id: branchId },
      include: { shop: true },
    });

    if (!branch) {
      return NextResponse.json(
        { success: false, error: "Laanta lama helin / Branch not found" },
        { status: 404 }
      );
    }
    if (branch.shopId !== shopId) {
      return NextResponse.json({ success: false, error: "Branch not found" }, { status: 404 });
    }

    const data = validation.data;

    // Check code uniqueness if branchCode changed
    if (data.branchCode && data.branchCode.trim().toUpperCase() !== branch.branchCode) {
      const formattedCode = data.branchCode.trim().toUpperCase();
      const existing = await prisma.branch.findFirst({
        where: {
          shopId: branch.shopId,
          branchCode: formattedCode,
          id: { not: branchId },
        },
      });

      if (existing) {
        return NextResponse.json(
          {
            success: false,
            error: `Koodhka '${formattedCode}' mar hore ayaa loo isticmaalay laan kale / Branch code '${formattedCode}' already taken.`,
          },
          { status: 409 }
        );
      }
      data.branchCode = formattedCode;
    }

    // If making this branch the main branch, demote previous main branch
    if (data.isMain === true && !branch.isMain) {
      await prisma.branch.updateMany({
        where: { shopId: branch.shopId, isMain: true },
        data: { isMain: false },
      });
    }

    const updated = await prisma.branch.update({
      where: { id: branchId },
      data: {
        name: data.name ?? branch.name,
        branchCode: data.branchCode ?? branch.branchCode,
        address: data.address ?? branch.address,
        city: data.city ?? branch.city,
        district: data.district ?? branch.district,
        phone: data.phone ?? branch.phone,
        openingHours: data.openingHours ?? branch.openingHours,
        gpsLat: data.gpsLat ?? branch.gpsLat,
        gpsLng: data.gpsLng ?? branch.gpsLng,
        managerId: data.managerId !== undefined ? data.managerId : branch.managerId,
        isMain: data.isMain !== undefined ? data.isMain : branch.isMain,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Laanta "${updated.name}" si guul leh ayaa loo cusbooneysiiyey / Branch updated successfully.`,
      branch: updated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to update branch";
    console.error("[Update Branch Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
