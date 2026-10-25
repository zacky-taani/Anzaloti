import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getAuthorizedSession } from "@/lib/api-auth";
import { CourierRegisterSchema } from "@/lib/delivery";
import prisma from "@/lib/prisma";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await getAuthorizedSession(UserRole.Customer, UserRole.Courier);
    if ("response" in auth) return auth.response;
    const courier = await prisma.courier.findUnique({
      where: { userId: auth.session.user.id },
      select: { id: true, kycStatus: true, isApproved: true, rejectionReason: true },
    });
    if (!courier) {
      return NextResponse.json({ success: false, error: "Courier application not found." }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      courier: {
        ...courier,
        isApproved: courier.isApproved === true,
        kycStatus: courier.kycStatus || "Pending",
      },
    });
  } catch (error: unknown) {
    console.error("[Courier Application Status Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to load application status." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.Customer);
    if ("response" in auth) return auth.response;

    const parsed = CourierRegisterSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 });
    }

    const userId = auth.session.user.id;
    const { documents, ...application } = parsed.data;
    const filePattern = new RegExp(`^/api/uploads/kyc/${userId}/[0-9a-f-]{36}\\.(pdf|jpg|png|webp)$`);
    if (documents.some(({ fileUrl }) => !filePattern.test(fileUrl))) {
      return NextResponse.json({ success: false, error: "KYC documents must be uploaded to this account." }, { status: 400 });
    }

    await Promise.all(
      documents.map(({ fileUrl }) =>
        fs.access(path.join(process.cwd(), "private_uploads", "kyc", userId, path.basename(fileUrl)))
      )
    );

    const existing = await prisma.courier.findUnique({ where: { userId } });
    if (existing) {
      return NextResponse.json({ success: false, error: "A courier application already exists for this account." }, { status: 409 });
    }

    const courier = await prisma.$transaction(async (tx) => {
      const created = await tx.courier.create({
        data: {
          userId,
          vehicleClass: application.vehicleClass,
          licenseNumber: application.licenseNumber.trim(),
          vehiclePlate: application.vehiclePlate,
          mobileMoneyProvider: application.mobileMoneyProvider,
          mobileMoneyPhone: application.mobileMoneyPhone,
          kycDocuments: JSON.stringify(documents),
          status: "Offline",
          isApproved: false,
          kycStatus: "Pending",
          backgroundCheckStatus: "Pending",
        },
      });
      return created;
    });

    return NextResponse.json({
      success: true,
      message: "Application submitted. Courier access will be enabled after KYC and safety review.",
      courier: { id: courier.id, status: courier.status, kycStatus: courier.kycStatus },
    }, { status: 201 });
  } catch (error: unknown) {
    console.error("[Courier Application Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to submit courier application." }, { status: 500 });
  }
}
