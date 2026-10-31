import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

/**
 * Branch Deactivation Endpoint
 * Analysis.md §5.2 Decision #4 & plan.md §3.2:
 * - New checkouts targeting the deactivated branch are immediately blocked
 * - In-flight active orders must still be fulfilled
 * - Stock records remain in DB marked inactive/unavailable
 */
export async function POST(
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

    if (!branch.isActive) {
      return NextResponse.json(
        { success: false, error: "Laantu mar hore ayay xirnayd / Branch is already deactivated." },
        { status: 400 }
      );
    }

    const updated = await prisma.branch.update({
      where: { id: branchId },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: `Laanta "${updated.name}" waa la xiray (Deactivated). Dalabyada cusub waa la xanibay, kuwii horena way soconayaan / Branch deactivated. New checkouts blocked; in-flight orders remain active.`,
      branch: updated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to deactivate branch";
    console.error("[Deactivate Branch Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
