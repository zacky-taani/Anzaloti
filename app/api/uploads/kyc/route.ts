import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { getAuthorizedSession } from "@/lib/api-auth";
import { UserRole } from "@/types";
import { validateKycUpload } from "@/lib/kyc-upload-validation";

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

    const bytes = Buffer.from(await file.arrayBuffer());
    const validationError = validateKycUpload(file.size, file.type, bytes, documentType);
    if (validationError) {
      return NextResponse.json({ success: false, error: validationError }, { status: 400 });
    }
    const detectedType = file.type;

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
