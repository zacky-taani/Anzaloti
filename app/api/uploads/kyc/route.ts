import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedSession(UserRole.Customer, UserRole.ShopOwner, UserRole.Courier);
    if ("response" in auth) return auth.response;

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const documentType = (formData.get("documentType") as string) || "Other";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Fadlan soo geli dukumeenti / No file uploaded" },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: "File size must be between 1 byte and 5 MB.",
        },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const detectedType =
      bytes.subarray(0, 5).toString("ascii") === "%PDF-"
        ? "application/pdf"
        : bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
          ? "image/jpeg"
          : bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
            ? "image/png"
            : bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
                bytes.subarray(8, 12).toString("ascii") === "WEBP"
              ? "image/webp"
              : null;

    if (!detectedType || file.type !== detectedType) {
      return NextResponse.json(
        {
          success: false,
          error: "File content does not match an allowed PDF, PNG, JPEG, or WebP type.",
        },
        { status: 400 }
      );
    }

    if (!/^[A-Za-z0-9_-]{1,40}$/.test(documentType)) {
      return NextResponse.json({ success: false, error: "Invalid document type." }, { status: 400 });
    }

    const ownerId = auth.session.user.id;
    const uploadDir = path.join(process.cwd(), "private_uploads", "kyc", ownerId);
    await fs.mkdir(uploadDir, { recursive: true });

    const extensions: Record<string, string> = {
      "application/pdf": ".pdf",
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    };
    const uniqueName = `${crypto.randomUUID()}${extensions[detectedType]}`;
    const filePath = path.join(uploadDir, uniqueName);

    await fs.writeFile(filePath, bytes);

    const fileUrl = `/api/uploads/kyc/${ownerId}/${uniqueName}`;

    return NextResponse.json({
      success: true,
      fileUrl,
      fileName: file.name,
      fileSize: file.size,
      mimeType: detectedType,
      documentType,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to upload document";
    console.error("[Upload KYC Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
