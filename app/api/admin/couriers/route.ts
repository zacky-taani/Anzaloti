import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import prisma from "@/lib/prisma";
import { getPlatformStaffSession } from "@/lib/platform-rbac";
import { UserRole } from "@/types";
import { evaluateCourierTier } from "@/lib/delivery";
import { AuditLogError, recordAuditEvent } from "@/lib/audit-log";

export const dynamic = "force-dynamic";

const ReviewSchema = z.object({
  action: z.literal("review"),
  courierId: z.string().regex(/^[a-f\d]{24}$/i),
  decision: z.enum(["Approved", "Rejected"]),
  mobileMoneyVerified: z.boolean(),
  backgroundCheckStatus: z.enum(["Pending", "Passed", "Failed"]),
  rejectionReason: z.string().trim().max(1000).optional(),
}).strict();

const ReassignSchema = z.object({
  action: z.literal("reassign"),
  routeId: z.string().regex(/^[a-f\d]{24}$/i),
  courierId: z.string().regex(/^[a-f\d]{24}$/i),
}).strict();

const TierSchema = z.object({
  action: z.literal("set_tier"),
  courierId: z.string().regex(/^[a-f\d]{24}$/i),
  tier: z.enum(["Active", "VerifiedPro", "EliteCaptain"]),
}).strict();

const CreateRouteSchema = z.object({
  action: z.literal("create_route"),
  orderId: z.string().regex(/^[a-f\d]{24}$/i),
  courierId: z.string().regex(/^[a-f\d]{24}$/i),
}).strict();

export async function GET() {
  try {
    const auth = await getPlatformStaffSession("fleet:view");
    if ("response" in auth) return auth.response;

    const [couriers, routes, readyOrders] = await Promise.all([
      prisma.courier.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
      prisma.deliveryRoute.findMany({
        where: { status: { in: ["Pending", "Assigned"] } },
        orderBy: { createdAt: "asc" },
        take: 200,
      }),
      prisma.order.findMany({
        where: {
          status: "ReadyForDelivery",
          deliveryMethod: "Anzaloti-Delivery",
          deliveryOtp: { not: null },
          shippingAddress: { not: null },
        },
        select: {
          id: true,
          orderNumber: true,
          shopId: true,
          branchId: true,
          shippingAddress: true,
          deliveryFee: true,
          customerName: true,
        },
        orderBy: { createdAt: "asc" },
        take: 100,
      }),
    ]);
    const userIds = [...new Set(couriers.map(({ userId }) => userId))];
    const users = userIds.length
      ? await prisma.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, name: true, email: true, phone: true },
        })
      : [];
    const userById = new Map(users.map((user) => [user.id, user]));

    return NextResponse.json({
      success: true,
      couriers: couriers.map((courier) => ({
        ...courier,
        tierOverride: courier.tierOverride || null,
        currentLat: courier.currentLat ?? null,
        currentLng: courier.currentLng ?? null,
        isApproved: courier.isApproved === true,
        kycStatus: courier.kycStatus || "Pending",
        kycDocuments: courier.kycDocuments || "[]",
        mobileMoneyVerified: courier.mobileMoneyVerified === true,
        backgroundCheckStatus: courier.backgroundCheckStatus || "Pending",
        applicant: userById.get(courier.userId) || null,
        documents: JSON.parse(courier.kycDocuments || "[]"),
      })),
      routes,
      readyOrders,
    });
  } catch (error: unknown) {
    console.error("[Admin Courier Queue Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load courier fleet." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getPlatformStaffSession("fleet:reassign");
    if ("response" in auth) return auth.response;
    const parsed = CreateRouteSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { orderId, courierId } = parsed.data;
    const [order, courier] = await Promise.all([
      prisma.order.findUnique({ where: { id: orderId } }),
      prisma.courier.findUnique({ where: { id: courierId } }),
    ]);
    if (!order || order.status !== "ReadyForDelivery" || order.deliveryMethod !== "Anzaloti-Delivery") {
      return NextResponse.json({ success: false, error: "Order is not ready for Anzaloti delivery." }, { status: 409 });
    }
    if (!order.shippingAddress?.trim() || !order.deliveryOtp || !/^\d{4}$/.test(order.deliveryOtp)) {
      return NextResponse.json({ success: false, error: "Order is missing a delivery address or valid handover OTP." }, { status: 409 });
    }
    const deliveryAddress = order.shippingAddress;
    const deliveryOtp = order.deliveryOtp;
    if (!courier || courier.isApproved !== true || courier.kycStatus !== "Approved" || courier.status !== "Online") {
      return NextResponse.json({ success: false, error: "Select an approved courier who is online." }, { status: 400 });
    }
    const activeRoute = await prisma.deliveryRoute.findFirst({
      where: { courierId, status: { in: ["Assigned", "Accepted", "InTransit"] } },
      select: { id: true },
    });
    if (activeRoute) {
      return NextResponse.json({ success: false, error: "Courier already has an active route." }, { status: 409 });
    }

    const route = await prisma.$transaction(async (tx) => {
      const claimed = await tx.order.updateMany({
        where: {
          id: order.id,
          status: "ReadyForDelivery",
          deliveryMethod: "Anzaloti-Delivery",
        },
        data: { status: "InTransit" },
      });
      if (claimed.count !== 1) return null;

      const created = await tx.deliveryRoute.create({
        data: {
          routeNumber: `ANZ-DISP-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 8).toUpperCase()}`,
          orderIds: JSON.stringify([order.id]),
          courierId: courier.id,
          status: "Assigned",
          pickupBranchIds: JSON.stringify([order.branchId]),
          deliveryAddress,
          estimatedFee: order.deliveryFee,
          deliveryOtp,
        },
      });
      await tx.courierAssignment.create({ data: { routeId: created.id, courierId: courier.id } });
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: "InTransit",
          changedBy: auth.session.user.id,
          note: `Assigned to courier route ${created.routeNumber}.`,
        },
      });
      return created;
    });

    if (!route) {
      return NextResponse.json({ success: false, error: "Order changed while dispatch was being assigned. Refresh and try again." }, { status: 409 });
    }
    return NextResponse.json({ success: true, route }, { status: 201 });
  } catch (error: unknown) {
    console.error("[Admin Courier Dispatch Create Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to create courier dispatch." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const review = ReviewSchema.safeParse(body);
    const tierUpdate = TierSchema.safeParse(body);
    const reassignment = ReassignSchema.safeParse(body);
    const requiredPermission = reassignment.success ? "fleet:reassign" : "fleet:manage_couriers";
    const auth = await getPlatformStaffSession(requiredPermission);
    if ("response" in auth) return auth.response;

    if (review.success) {
      const { courierId, decision, mobileMoneyVerified, backgroundCheckStatus, rejectionReason } = review.data;
      const courier = await prisma.courier.findUnique({ where: { id: courierId } });
      if (!courier) {
        return NextResponse.json({ success: false, error: "Courier application not found." }, { status: 404 });
      }
      if (decision === "Approved" && (!mobileMoneyVerified || backgroundCheckStatus !== "Passed")) {
        return NextResponse.json({ success: false, error: "Mobile-money verification and a passed safety check are required for activation." }, { status: 400 });
      }
      if (decision === "Rejected" && !rejectionReason?.trim()) {
        return NextResponse.json({ success: false, error: "A reason is required when rejecting an application." }, { status: 400 });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const reviewed = await tx.courier.update({
          where: { id: courier.id },
          data: {
            kycStatus: decision,
            isApproved: decision === "Approved",
            status: "Offline",
            mobileMoneyVerified,
            backgroundCheckStatus,
            rejectionReason: decision === "Rejected" ? rejectionReason!.trim() : null,
            kycReviewedBy: auth.session.user.id,
            kycReviewedAt: new Date(),
          },
        });
        const applicant = await tx.user.findUnique({
          where: { id: courier.userId },
          select: { role: true },
        });
        if (applicant && [UserRole.Customer, UserRole.Courier].includes(applicant.role as UserRole)) {
          await tx.user.update({
            where: { id: courier.userId },
            data: { role: decision === "Approved" ? UserRole.Courier : UserRole.Customer },
          });
        }
        return reviewed;
      });

      await recordAuditEvent({
        actorId: auth.session.user.id,
        actorRole: auth.session.user.role,
        action: decision === "Approved" ? "courier.approved" : "courier.rejected",
        entityType: "Courier",
        entityId: courier.id,
        metadata: {
          decision,
          mobileMoneyVerified,
          backgroundCheckStatus,
          rejectionReason: decision === "Rejected" ? rejectionReason : null,
        },
      });

      return NextResponse.json({ success: true, courier: updated });
    }

    if (tierUpdate.success) {
      const courier = await prisma.courier.findUnique({ where: { id: tierUpdate.data.courierId } });
      if (!courier) return NextResponse.json({ success: false, error: "Courier not found." }, { status: 404 });
      const maxEligibleTier = evaluateCourierTier(courier.totalDeliveries, courier.rating, courier.incidentCount);
      const tierRank = { Active: 0, VerifiedPro: 1, EliteCaptain: 2 };
      if (tierRank[tierUpdate.data.tier] > tierRank[maxEligibleTier]) {
        return NextResponse.json({ success: false, error: `Courier does not meet ${tierUpdate.data.tier} tier requirements.` }, { status: 409 });
      }
      const updated = await prisma.courier.update({
        where: { id: courier.id },
        data: {
          tier: tierUpdate.data.tier,
          tierOverride: tierUpdate.data.tier === maxEligibleTier ? null : tierUpdate.data.tier,
        },
      });

      await recordAuditEvent({
        actorId: auth.session.user.id,
        actorRole: auth.session.user.role,
        action: "courier.tier_updated",
        entityType: "Courier",
        entityId: courier.id,
        metadata: {
          previousTier: courier.tier,
          newTier: tierUpdate.data.tier,
          tierOverride: updated.tierOverride,
        },
      });

      return NextResponse.json({ success: true, courier: updated });
    }

    if (!reassignment.success) {
      return NextResponse.json({ success: false, error: review.error.issues[0]?.message || tierUpdate.error.issues[0]?.message || reassignment.error.issues[0]?.message || "Invalid fleet action." }, { status: 400 });
    }

    const { routeId, courierId } = reassignment.data;
    const [route, courier] = await Promise.all([
      prisma.deliveryRoute.findUnique({ where: { id: routeId } }),
      prisma.courier.findUnique({ where: { id: courierId } }),
    ]);
    if (!route) return NextResponse.json({ success: false, error: "Delivery route not found." }, { status: 404 });
    if (!courier || courier.isApproved !== true || courier.kycStatus !== "Approved" || courier.status !== "Online") {
      return NextResponse.json({ success: false, error: "Select an approved courier who is online." }, { status: 400 });
    }
    if (route.courierId === courier.id) {
      return NextResponse.json({ success: false, error: "This courier is already assigned to the route." }, { status: 409 });
    }
    if (!["Pending", "Assigned"].includes(route.status)) {
      return NextResponse.json({ success: false, error: "Only pending or unaccepted assigned routes can be reassigned." }, { status: 409 });
    }
    const existingRoute = await prisma.deliveryRoute.findFirst({
      where: {
        courierId: courier.id,
        id: { not: route.id },
        status: { in: ["Assigned", "Accepted", "InTransit"] },
      },
      select: { id: true },
    });
    if (existingRoute) {
      return NextResponse.json({ success: false, error: "Courier already has an active route." }, { status: 409 });
    }

    const assignment = await prisma.$transaction(async (tx) => {
      const updated = await tx.deliveryRoute.updateMany({
        where: { id: routeId, status: { in: ["Pending", "Assigned"] } },
        data: { courierId, status: "Assigned" },
      });
      if (updated.count !== 1) return null;

      await tx.courierAssignment.updateMany({
        where: { routeId, declinedAt: null, acceptedAt: null },
        data: { declinedAt: new Date(), declineReason: "Reassigned by platform logistics." },
      });
      return tx.courierAssignment.create({ data: { routeId, courierId } });
    });

    if (!assignment) {
      return NextResponse.json({ success: false, error: "Route changed while reassignment was in progress. Refresh and try again." }, { status: 409 });
    }

    await recordAuditEvent({
      actorId: auth.session.user.id,
      actorRole: auth.session.user.role,
      action: "dispatch.reassigned",
      entityType: "DeliveryRoute",
      entityId: routeId,
      metadata: {
        previousCourierId: route.courierId,
        newCourierId: courierId,
      },
    });

    return NextResponse.json({ success: true, assignment });
  } catch (error: unknown) {
    if (error instanceof AuditLogError) {
      console.error("[Courier Audit Error]:", error.cause);
      return NextResponse.json(
        { success: false, error: "Fleet action was applied, but its audit event could not be recorded. Contact an administrator." },
        { status: 503 }
      );
    }
    console.error("[Admin Courier Management Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to update courier fleet." }, { status: 500 });
  }
}
