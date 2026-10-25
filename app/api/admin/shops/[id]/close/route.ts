import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { ShopStatus } from "@/types";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

const CloseSchema = z.object({
  reason: z.string().min(5, "Mandatory reason required for shop closure (min 5 characters)"),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.SystemAdmin);
    if ("response" in auth) return auth.response;

    const shopId = params.id;
    const body = await request.json();
    const validation = CloseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { reason } = validation.data;

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
    });

    if (!shop) {
      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }

    const updatedShop = await prisma.shop.update({
      where: { id: shopId },
      data: {
        status: ShopStatus.Closed,
        rejectionReason: `Closed: ${reason}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Shop "${shop.name}" has been permanently closed.`,
      shop: updatedShop,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to close shop";
    console.error("[Admin Close Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
