import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const documentType = (formData.get("documentType") as string) || "Other";

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Fadlan soo geli dukumeenti / No file uploaded" },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Nooca faylka lama ogola. Kaliya PDF, PNG, ama JPEG / File type not allowed. Only PDF, PNG, and JPEG allowed.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: "Faylku aad buu u weyn yahay (ugu badnaan 5MB) / File too large (max 5MB)",
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure uploads directory exists
    const uploadDir = path.join(process.cwd(), "public", "uploads", "kyc");
    await fs.mkdir(uploadDir, { recursive: true });

    // Generate unique safe filename
    const ext = path.extname(file.name) || (file.type === "application/pdf" ? ".pdf" : ".png");
    const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const filePath = path.join(uploadDir, uniqueName);

    await fs.writeFile(filePath, buffer);

    const fileUrl = `/uploads/kyc/${uniqueName}`;

    return NextResponse.json({
      success: true,
      fileUrl,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      documentType,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to upload document";
    console.error("[Upload KYC Error]:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
