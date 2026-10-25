import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ShopStatus } from "@/types";
import { getPlatformStaffSession } from "@/lib/platform-rbac";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getPlatformStaffSession("shops:suspend");
    if ("response" in auth) return auth.response;

    const shopId = params.id;

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
    });

    if (!shop) {
      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }

    const updatedShop = await prisma.shop.update({
      where: { id: shopId },
      data: { status: ShopStatus.Suspended },
    });

    return NextResponse.json({
      success: true,
      message: `Shop "${shop.name}" has been suspended.`,
      shop: updatedShop,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to suspend shop";
    console.error("[Admin Suspend Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
