import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const auth = await getAuthorizedSession(
      UserRole.Customer,
      UserRole.ShopOwner,
      UserRole.Courier,
      UserRole.SystemAdmin
    );
    if ("response" in auth) return auth.response;

    const routeParams = await params;
    const [ownerId, filename] = routeParams.path;
    if (
      !ownerId ||
      !filename ||
      routeParams.path.length !== 2 ||
      !/^[A-Za-z0-9_-]{1,40}$/.test(ownerId) ||
      !/^[0-9a-f-]{36}\.(pdf|jpg|png|webp)$/.test(filename)
    ) {
      return NextResponse.json({ success: false, error: "Document not found." }, { status: 404 });
    }

    const fileUrl = `/api/uploads/kyc/${ownerId}/${filename}`;
    const [shopDocument, courier] = await Promise.all([
      prisma.shopDocument.findFirst({
        where: { fileUrl },
        include: {
          application: {
            include: { shop: { select: { id: true, ownerId: true } } },
          },
        },
      }),
      prisma.courier.findUnique({ where: { userId: ownerId }, select: { kycDocuments: true } }),
    ]);
    const courierDocuments = courier?.kycDocuments
      ? JSON.parse(courier.kycDocuments) as { fileUrl: string; mimeType: string }[]
      : [];
    const courierDocument = courierDocuments.find((entry) => entry.fileUrl === fileUrl);
    const isShopDocument = Boolean(
      shopDocument && shopDocument.application.shop.ownerId === ownerId
    );
    const isCourierDocument = Boolean(courierDocument);

    if (!isShopDocument && !isCourierDocument) {
      return NextResponse.json({ success: false, error: "Document not found." }, { status: 404 });
    }

    if (
      auth.session.user.role !== UserRole.SystemAdmin &&
      auth.session.user.id !== ownerId
    ) {
      return NextResponse.json({ success: false, error: "You are not authorized to view this document." }, { status: 403 });
    }

    const filePath = path.join(process.cwd(), "private_uploads", "kyc", ownerId, filename);
    const file = await fs.readFile(filePath);

    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": shopDocument?.mimeType || courierDocument?.mimeType || "application/octet-stream",
        "Content-Length": String(file.byteLength),
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return NextResponse.json({ success: false, error: "Document file is unavailable." }, { status: 404 });
    }
    console.error("[KYC Document Download Error]:", error);
    return NextResponse.json({ success: false, error: "Failed to retrieve document." }, { status: 500 });
  }
}
