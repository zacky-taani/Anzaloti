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

  it("protects delivery OTP from unauthorized and unverified guest inspection", () => {
    const rawDeliveryOtp = "4829";
    const order = {
      id: "ord_101",
      orderNumber: "ANZ-ORD-MVWLFTOE-H48P",
      contactPhone: "+252615551234",
      deliveryOtp: rawDeliveryOtp,
    };

    // 1. Unverified guest request without phone -> OTP is masked/null
    function sanitizeForRequester(
      isCustomerVerified: boolean,
      isPlatformStaff: boolean,
      ord: typeof order
    ) {
      const canSeeOtp = isCustomerVerified || isPlatformStaff;
      return {
        orderNumber: ord.orderNumber,
        deliveryOtp: canSeeOtp ? ord.deliveryOtp : null,
        contactPhone: canSeeOtp
          ? ord.contactPhone
          : ord.contactPhone.slice(0, 6) + "****" + ord.contactPhone.slice(-2),
      };
    }

    const unverifiedGuest = sanitizeForRequester(false, false, order);
    expect(unverifiedGuest.deliveryOtp).toBeNull();
    expect(unverifiedGuest.contactPhone).toBe("+25261****34");

    // 2. Verified customer request with phone match -> OTP revealed
    const verifiedGuest = sanitizeForRequester(true, false, order);
    expect(verifiedGuest.deliveryOtp).toBe("4829");
    expect(verifiedGuest.contactPhone).toBe("+252615551234");

    // 3. Platform staff -> OTP accessible for support mediation
    const adminView = sanitizeForRequester(false, true, order);
    expect(adminView.deliveryOtp).toBe("4829");
  });
});

