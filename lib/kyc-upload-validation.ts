export const MAX_KYC_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function detectKycFileType(bytes: Buffer): string | null {
  if (bytes.subarray(0, 5).toString("ascii") === "%PDF-") return "application/pdf";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return "image/png";
  }
  if (bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP") {
    return "image/webp";
  }
  return null;
}

export function validateKycUpload(
  size: number,
  declaredType: string,
  bytes: Buffer,
  documentType: string,
): string | null {
  if (size <= 0 || size > MAX_KYC_FILE_SIZE) {
    return "File size must be between 1 byte and 5 MB.";
  }
  const detectedType = detectKycFileType(bytes);
  if (!detectedType || !ALLOWED_TYPES.has(declaredType) || declaredType !== detectedType) {
    return "File content does not match an allowed PDF, PNG, JPEG, or WebP type.";
  }
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(documentType)) {
    return "Invalid document type.";
  }
  return null;
}
