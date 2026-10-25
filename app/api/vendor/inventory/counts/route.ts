import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  CountCreateSchema,
  requiresOwnerApproval,
  applyPhysicalCount,
  type CountItem,
} from "@/lib/inventory";
import { canAccessVendorBranch, getVendorAccess, hasVendorPermission } from "@/lib/vendor-access";

// GET /api/vendor/inventory/counts — list physical count records
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const access = await getVendorAccess(session.user.id);
    if (!access || !hasVendorPermission(access, "inventory:view")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const shop = await prisma.shop.findFirst({
      where: { id: access.shopId },
      include: { branches: true },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const branchId = searchParams.get("branchId");

    if (branchId && !canAccessVendorBranch(access, branchId)) {
      return NextResponse.json({ error: "Branch not found" }, { status: 404 });
    }
    const where: any = { shopId: shop.id, branchId: branchId || { in: access.branchIds } };
    if (status) where.status = status;
    if (branchId) where.branchId = branchId;

    const counts = await prisma.inventoryCount.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const enriched = counts.map((c) => ({
      ...c,
      items: JSON.parse(c.items),
      branch: shop.branches.find((b) => b.id === c.branchId),
    }));

    return NextResponse.json({ counts: enriched });
  } catch (error: any) {
    console.error("[Counts GET]", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch counts" },
      { status: 500 }
    );
  }
}

// POST /api/vendor/inventory/counts — create a physical count
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const access = await getVendorAccess(session.user.id);
    if (!access || !hasVendorPermission(access, "inventory:adjust")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const shop = await prisma.shop.findFirst({
      where: { id: access.shopId },
      include: { branches: true },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = CountCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Verify branch belongs to shop
    const branch = shop.branches.find(
      (b) => b.id === parsed.data.branchId
    );
    if (!branch || !canAccessVendorBranch(access, parsed.data.branchId)) {
      return NextResponse.json(
        { error: "Branch not found in your shop" },
        { status: 404 }
      );
    }

    // Enrich items with expected quantities from current stock levels
    const enrichedItems: CountItem[] = [];
    for (const item of parsed.data.items) {
      const variant = await prisma.productVariant.findFirst({
        where: { id: item.variantId, product: { shopId: shop.id } },
        select: { id: true },
      });
      if (!variant) {
        return NextResponse.json({ error: "One or more counted variants do not belong to this shop." }, { status: 400 });
      }
      const sl = await prisma.stockLevel.findUnique({
        where: {
          productVariantId_branchId: {
            productVariantId: item.variantId,
            branchId: parsed.data.branchId,
          },
        },
      });

      enrichedItems.push({
        variantId: item.variantId,
        expectedQty: sl?.quantity ?? 0,
        actualQty: item.actualQty,
        variance: item.actualQty - (sl?.quantity ?? 0),
      });
    }

    // Determine approval level based on variance thresholds
    const needsOwnerApproval = requiresOwnerApproval(enrichedItems);

    // If minor variance and user is ShopOwner, auto-approve
    const autoApprove =
      !needsOwnerApproval || access.isOwner;

    const count = await prisma.inventoryCount.create({
      data: {
        branchId: parsed.data.branchId,
        shopId: shop.id,
        conductedBy: access.userId,
        items: JSON.stringify(enrichedItems),
        status: autoApprove ? "Approved" : "PendingApproval",
        approvedBy: autoApprove ? access.userId : null,
        notes: parsed.data.notes,
      },
    });

    return NextResponse.json(
      {
        message: autoApprove
          ? "Physical count created and auto-approved (minor variance)"
          : "Physical count submitted for Shop Owner approval (major variance detected)",
        count: { ...count, items: enrichedItems },
        needsOwnerApproval: !autoApprove,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("[Counts POST]", error);
    return NextResponse.json(
      { error: error.message || "Failed to create count" },
      { status: 500 }
    );
  }
}

// PATCH /api/vendor/inventory/counts — approve or apply a count
export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const access = await getVendorAccess(session.user.id);
    if (!access?.isOwner) {
      return NextResponse.json(
        { error: "Only Shop Owner can approve or apply counts" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { countId, action: countAction } = body;

    if (!countId || !countAction) {
      return NextResponse.json(
        { error: "countId and action are required" },
        { status: 400 }
      );
    }

    const count = await prisma.inventoryCount.findUnique({
      where: { id: countId },
    });

    if (!count) {
      return NextResponse.json({ error: "Count not found" }, { status: 404 });
    }

    const shop = await prisma.shop.findFirst({
      where: { ownerId: access.userId },
    });

    if (!shop || count.shopId !== shop.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (countAction === "approve") {
      if (count.status !== "PendingApproval") {
        return NextResponse.json(
          { error: `Cannot approve count with status: ${count.status}` },
          { status: 400 }
        );
      }

      await prisma.inventoryCount.update({
        where: { id: countId },
        data: { status: "Approved", approvedBy: access.userId },
      });

      return NextResponse.json({ message: "Count approved" });
    }

    if (countAction === "apply") {
      const result = await applyPhysicalCount(countId, access.userId);

      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }

      return NextResponse.json({
        message: `Count applied. ${result.adjusted} items adjusted.`,
        adjusted: result.adjusted,
      });
    }

    return NextResponse.json(
      { error: `Invalid action: ${countAction}. Must be: approve, apply` },
      { status: 400 }
    );
  } catch (error: any) {
    console.error("[Counts PATCH]", error);
    return NextResponse.json(
      { error: error.message || "Failed to update count" },
      { status: 500 }
    );
  }
}
