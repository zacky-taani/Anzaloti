import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

/**
 * Branch Reactivation Endpoint
 * Analysis.md §5.2 Decision #5 & plan.md §3.2:
 * - Controlled directly by the Shop Owner as self-service toggle
 * - No Admin approval required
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

    if (branch.isActive) {
      return NextResponse.json(
        { success: false, error: "Laantu mar hore ayay furanayd / Branch is already active." },
        { status: 400 }
      );
    }

    const updated = await prisma.branch.update({
      where: { id: branchId },
      data: { isActive: true },
    });

    return NextResponse.json({
      success: true,
      message: `Laanta "${updated.name}" dib ayaa loo furay (Reactivated). Waxay diyaar u tahay iibka iyo dalabyada / Branch reactivated successfully. Ready for checkouts and order fulfillment.`,
      branch: updated,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to reactivate branch";
    console.error("[Reactivate Branch Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
