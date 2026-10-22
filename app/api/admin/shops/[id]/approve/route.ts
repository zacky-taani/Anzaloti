import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ShopStatus } from "@/types";
import { devShopsStore } from "@/lib/dev-store";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const shopId = params.id;

    try {
      const shop = await prisma.shop.findUnique({
        where: { id: shopId },
        include: { applications: { orderBy: { submittedAt: "desc" }, take: 1 } },
      });

      if (!shop) {
        throw new Error("Shop not found in DB");
      }

      const updatedShop = await prisma.shop.update({
        where: { id: shopId },
        data: {
          status: ShopStatus.Approved,
          rejectionReason: null,
        },
      });

      if (shop.applications.length > 0) {
        await prisma.shopApplication.update({
          where: { id: shop.applications[0].id },
          data: { status: ShopStatus.Approved },
        });
      }

      return NextResponse.json({
        success: true,
        message: `Shop "${shop.name}" has been approved successfully!`,
        shop: updatedShop,
      });
    } catch {
      // Dev in-memory fallback
      const devShop = devShopsStore.find((s) => s.id === shopId);
      if (devShop) {
        devShop.status = "Approved";
        devShop.rejectionReason = undefined;
        if (devShop.applications.length > 0) {
          devShop.applications[0].status = "Approved";
        }
        return NextResponse.json({
          success: true,
          message: `Shop "${devShop.name}" has been approved successfully! (Dev Store)`,
          shop: devShop,
        });
      }

      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to approve shop";
    console.error("[Admin Approve Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
