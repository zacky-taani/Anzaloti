import { describe, expect, it } from "vitest";
import { UserRole } from "../types";
import { validateKycUpload } from "../lib/kyc-upload-validation";
import { getVendorOrderScope } from "../lib/vendor-order-scope";
import type { VendorAccess } from "../lib/vendor-access";

const access: VendorAccess = {
  userId: "staff-1",
  shopId: "shop-a",
  isOwner: false,
  branchIds: ["branch-a1"],
  permissions: ["orders:view"],
};

describe("Phase 14 security controls", () => {
  it("restricts vendor order queries to their shop and assigned branches", () => {
    expect(getVendorOrderScope(UserRole.ShopStaff, access, "shop-a")).toEqual({
      where: { shopId: "shop-a", branchId: { in: ["branch-a1"] } },
    });
    expect(getVendorOrderScope(UserRole.ShopStaff, access, "shop-b")).toMatchObject({
      error: "Shop access denied",
      status: 403,
    });
    expect(getVendorOrderScope(UserRole.ShopStaff, access, "shop-a", "branch-b1")).toMatchObject({
      error: "Branch not found.",
      status: 404,
    });
    expect(getVendorOrderScope(UserRole.ShopStaff, access, "shop-a", "branch-a1")).toEqual({
      where: { shopId: "shop-a", branchId: "branch-a1" },
    });
  });

  it("validates KYC upload size, magic bytes, declared MIME type, and document type", () => {
    const pdf = Buffer.from("%PDF-1.7\n");
    expect(validateKycUpload(pdf.length, "application/pdf", pdf, "business_license")).toBeNull();
    expect(validateKycUpload(pdf.length, "image/png", pdf, "business_license")).toContain("content");
    expect(validateKycUpload(0, "application/pdf", pdf, "business_license")).toContain("size");
    expect(validateKycUpload(5 * 1024 * 1024 + 1, "application/pdf", pdf, "business_license")).toContain("size");
    expect(validateKycUpload(pdf.length, "application/pdf", pdf, "../private")).toBe("Invalid document type.");
  });
});
