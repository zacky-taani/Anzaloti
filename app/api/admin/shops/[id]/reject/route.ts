import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { ShopStatus } from "@/types";
import { devShopsStore } from "@/lib/dev-store";

const RejectSchema = z.object({
  reason: z.string().min(5, "Rejection reason must be at least 5 characters"),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const shopId = params.id;
    const body = await request.json();
    const validation = RejectSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { reason } = validation.data;
    const rejectionTime = new Date();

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
          status: ShopStatus.Rejected,
          rejectionReason: reason,
          rejectedAt: rejectionTime,
        },
      });

      if (shop.applications.length > 0) {
        await prisma.shopApplication.update({
          where: { id: shop.applications[0].id },
          data: {
            status: ShopStatus.Rejected,
            rejectionReason: reason,
            rejectedAt: rejectionTime,
          },
        });
      }

      return NextResponse.json({
        success: true,
        message: `Shop "${shop.name}" has been rejected. 7-day cooldown enforced.`,
        shop: updatedShop,
      });
    } catch {
      // Dev in-memory fallback
      const devShop = devShopsStore.find((s) => s.id === shopId);
      if (devShop) {
        devShop.status = "Rejected";
        devShop.rejectionReason = reason;
        devShop.rejectedAt = rejectionTime.toISOString();
        if (devShop.applications.length > 0) {
          devShop.applications[0].status = "Rejected";
          devShop.applications[0].rejectionReason = reason;
          devShop.applications[0].rejectedAt = rejectionTime.toISOString();
        }
        return NextResponse.json({
          success: true,
          message: `Shop "${devShop.name}" has been rejected. 7-day cooldown enforced. (Dev Store)`,
          shop: devShop,
        });
      }

      return NextResponse.json({ success: false, error: "Shop not found" }, { status: 404 });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to reject shop";
    console.error("[Admin Reject Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
