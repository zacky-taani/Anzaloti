import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { BranchCreateSchema, generateBranchCode, PLAN_BRANCH_LIMITS } from "@/lib/branches";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.ShopOwner);
    if ("response" in auth) return auth.response;
    const shopId = auth.session.user.shopId;

    if (!shopId) {
      return NextResponse.json(
        { success: false, error: "Fadlan soo gal ama bixi dukaanka / Shop ID is required or vendor must be logged in" },
        { status: 401 }
      );
    }

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      select: { id: true, name: true, slug: true, plan: true, status: true },
    });

    if (!shop) {
      return NextResponse.json(
        { success: false, error: "Dukaanka lama helin / Shop not found" },
        { status: 404 }
      );
    }

    const branches = await prisma.branch.findMany({
      where: { shopId },
      orderBy: [{ isMain: "desc" }, { createdAt: "asc" }],
    });

    const limit = PLAN_BRANCH_LIMITS[shop.plan] ?? 1;
    const currentCount = branches.length;

    return NextResponse.json({
      success: true,
      branches,
      plan: shop.plan,
      limit,
      currentCount,
      canAddMore: currentCount < limit,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch branches";
    console.error("[Get Branches Error]:", error);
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
        { success: false, error: "Dukaanka lama aqoonsan / Shop identification required" },
        { status: 401 }
      );
    }

    const validation = BranchCreateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
    });

    if (!shop) {
      return NextResponse.json(
        { success: false, error: "Dukaanka lama helin / Shop not found" },
        { status: 404 }
      );
    }

    // Verify shop status per Analysis.md §4.2: Rejected and Closed shops cannot create branches
    if (shop.status === "Rejected" || shop.status === "Closed") {
      return NextResponse.json(
        {
          success: false,
          error: "Dukaanka xiran ama la diiday ma abuuri karo laamo / Cannot create branches for rejected or closed shops.",
        },
        { status: 403 }
      );
    }

    // Check plan limits (Starter: 1, Standard: 3, Premium: 10) per Analysis.md §5.2 Decision #1
    const limit = PLAN_BRANCH_LIMITS[shop.plan] ?? 1;
    const currentCount = await prisma.branch.count({
      where: { shopId },
    });

    if (currentCount >= limit) {
      return NextResponse.json(
        {
          success: false,
          error: `Waxaad gaartay xadka ugu badan ee laamaha qorshahaaga (${limit} laamood). Fadlan u dallac qorshe sare si aad u darto laamo cusub / You have reached your plan limit of ${limit} branch(es). Please upgrade to add more.`,
          currentCount,
          limit,
          plan: shop.plan,
        },
        { status: 403 }
      );
    }

    const data = validation.data;

    // Generate or sanitize branch code per Analysis.md §5.2 Decision #2
    let code = data.branchCode ? data.branchCode.trim().toUpperCase() : generateBranchCode(shop.slug, currentCount);

    // Verify code uniqueness within shop
    let existingCode = await prisma.branch.findFirst({
      where: { shopId, branchCode: code },
    });

    if (data.branchCode && existingCode) {
      return NextResponse.json(
        { success: false, error: `Koodhka laanta '${code}' mar hore ayaa loo isticmaalay dukaankan / Branch code '${code}' is already in use for this shop.` },
        { status: 409 }
      );
    }

    let counter = currentCount + 1;
    while (existingCode) {
      counter++;
      code = generateBranchCode(shop.slug, counter);
      existingCode = await prisma.branch.findFirst({
        where: { shopId, branchCode: code },
      });
    }

    // First branch is automatically main if no main branch exists
    const hasMainBranch = await prisma.branch.findFirst({
      where: { shopId, isMain: true },
    });
    const isMain = data.isMain || !hasMainBranch;

    // If new branch is designated main, demote others
    if (isMain && hasMainBranch) {
      await prisma.branch.updateMany({
        where: { shopId, isMain: true },
        data: { isMain: false },
      });
    }

    const newBranch = await prisma.branch.create({
      data: {
        shopId,
        name: data.name,
        branchCode: code,
        address: data.address,
        city: data.city || "Mogadishu",
        district: data.district,
        phone: data.phone,
        openingHours: data.openingHours,
        gpsLat: data.gpsLat,
        gpsLng: data.gpsLng,
        managerId: data.managerId || shop.ownerId, // defaults to Shop Owner per Decision #3
        isMain,
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Laanta "${newBranch.name}" (${newBranch.branchCode}) si guul leh ayaa loo abuuray / Branch created successfully!`,
        branch: newBranch,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create branch";
    console.error("[Create Branch Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
