import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { evaluateCourierTier } from "@/lib/delivery";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await getAuthorizedSession(UserRole.Courier, UserRole.SystemAdmin);
    if ("response" in auth) return auth.response;
    const userId = auth.session.user.id;

    const courier = await prisma.courier.findUnique({
      where: { userId },
      select: {
        id: true,
        status: true,
        isApproved: true,
        kycStatus: true,
        tier: true,
        tierOverride: true,
        walletBalance: true,
        rating: true,
        totalDeliveries: true,
        incidentCount: true,
      },
    });

    if (!courier) {
      return NextResponse.json({ success: false, error: "Courier application not found." }, { status: 404 });
    }

    const updatedTier = courier.tierOverride || evaluateCourierTier(courier.totalDeliveries, courier.rating, courier.incidentCount);
    const currentCourier = updatedTier === courier.tier
      ? courier
      : await prisma.courier.update({
          where: { id: courier.id },
          data: { tier: updatedTier },
          select: {
            id: true,
            status: true,
            isApproved: true,
            kycStatus: true,
            tier: true,
            tierOverride: true,
            walletBalance: true,
            rating: true,
            totalDeliveries: true,
            incidentCount: true,
          },
        });

    return NextResponse.json({
      success: true,
      courier: {
        ...currentCourier,
        isApproved: currentCourier.isApproved === true,
        kycStatus: currentCourier.kycStatus || "Pending",
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to load courier";
    console.error("[Get Courier Error]:", error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.Courier);
    if ("response" in auth) return auth.response;
    const validation = z.object({
      action: z.literal("update_status"),
      status: z.enum(["Offline", "Online"]),
      currentLat: z.number().min(-90).max(90).optional(),
      currentLng: z.number().min(-180).max(180).optional(),
    }).strict().safeParse(await request.json());
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const courier = await prisma.courier.findUnique({
      where: { userId: auth.session.user.id },
    });
    if (!courier) {
      return NextResponse.json({ success: false, error: "Courier application not found." }, { status: 404 });
    }

    if (validation.data.status === "Online" && (!courier.isApproved || courier.kycStatus !== "Approved")) {
      return NextResponse.json({ success: false, error: "Your courier application must be approved before going online." }, { status: 403 });
    }

    if (courier.status === "OnRoute" && validation.data.status === "Offline") {
      return NextResponse.json({ success: false, error: "Complete or hand over your active route before going offline." }, { status: 409 });
    }
    if (validation.data.status === "Offline") {
      const activeRoute = await prisma.deliveryRoute.findFirst({
        where: {
          courierId: courier.id,
          status: { in: ["Assigned", "Accepted", "InTransit"] },
        },
        select: { id: true },
      });
      if (activeRoute) {
        return NextResponse.json({ success: false, error: "Complete or hand over your assigned route before going offline." }, { status: 409 });
      }
    }

    const updated = await prisma.courier.update({
      where: { id: courier.id },
      data: {
        status: validation.data.status,
        ...(validation.data.currentLat !== undefined ? { currentLat: validation.data.currentLat } : {}),
        ...(validation.data.currentLng !== undefined ? { currentLng: validation.data.currentLng } : {}),
      },
    });
    return NextResponse.json(
      {
        success: true,
        courier: updated,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("[Courier Status Update Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to update courier status." }, { status: 500 });
  }
}
