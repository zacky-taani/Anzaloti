import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { DisputeCreateSchema } from "@/lib/marketplace";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthorizedSession(UserRole.Customer);
    if ("response" in auth) return auth.response;
    const userId = auth.session.user.id;

    const orderId = (await params).id;
    const body = await request.json();
    const validation = DisputeCreateSchema.safeParse({ ...body, orderId });

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { reason, description, evidenceUrls } = validation.data;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Dalabka lama helin / Order not found" },
        { status: 404 }
      );
    }
    if (order.customerId !== userId) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    if (order.status !== "Delivered" && order.status !== "Paid" && order.status !== "Processing") {
      return NextResponse.json(
        {
          success: false,
          error: "Dacwad waxaa la furi karaa kaliya marka dalabka la bixiyo ama la geeyo / Disputes can only be opened for paid or delivered orders",
        },
        { status: 400 }
      );
    }

    // Check if dispute already exists
    const existingDispute = await prisma.dispute.findFirst({
      where: { orderId: order.id },
    });

    if (existingDispute) {
      return NextResponse.json(
        {
          success: false,
          error: "Dacwad horey ayaa looga furay dalabkan / A dispute has already been raised for this order",
        },
        { status: 400 }
      );
    }

    const dispute = await prisma.dispute.create({
      data: {
        orderId: order.id,
        shopId: order.shopId,
        raisedBy: userId || order.customerId,
        reason,
        description,
        status: "Open",
        evidence: {
          create: (evidenceUrls || []).map((url) => ({
            fileUrl: url,
            uploadedBy: userId || order.customerId,
          })),
        },
      },
      include: { evidence: true },
    });

    // Mark vendor payout as Disputed so it cannot be released automatically
    await prisma.vendorPayout.updateMany({
      where: { orderId: order.id },
      data: { status: "Disputed" },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Dacwadaada si guul leh ayaa loo diiwaangeliyay / Dispute opened successfully",
        dispute,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create dispute";
    console.error("[Create Dispute Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
