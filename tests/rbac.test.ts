import { describe, it, expect } from "vitest";
import { hasPermission, hasBranchAccess, requireRole, getRoleRedirectUrl, getRoleDashboardUrl, Permissions } from "../lib/rbac";
import { UserRole, UserSession } from "../types";

describe("RBAC Permission Engine", () => {
  const adminSession: UserSession = {
    id: "admin-1",
    email: "admin@anzaloti.com",
    role: UserRole.SystemAdmin,
  };

  const vendorSession: UserSession = {
    id: "vendor-1",
    email: "owner@shop.com",
    role: UserRole.ShopOwner,
    shopId: "shop-101",
  };

  const staffSession: UserSession = {
    id: "staff-1",
    email: "staff@shop.com",
    role: UserRole.ShopStaff,
    shopId: "shop-101",
    branchIds: ["branch-1", "branch-2"],
  };

  const courierSession: UserSession = {
    id: "courier-1",
    email: "driver@delivery.com",
    role: UserRole.Courier,
    courierId: "courier-55",
  };

  it("should allow SystemAdmin universal platform permissions", () => {
    expect(hasPermission(adminSession, Permissions.ADMIN_APPROVE_REJECT_SHOPS)).toBe(true);
    expect(hasPermission(adminSession, Permissions.SHOP_VIEW_BRANCH_ORDERS)).toBe(true);
    expect(hasPermission(adminSession, Permissions.COURIER_SUBMIT_DELIVERY_OTP)).toBe(true);
  });

  it("should allow ShopOwner shop-scoped permissions but reject platform admin permissions", () => {
    expect(hasPermission(vendorSession, Permissions.SHOP_VIEW_BRANCH_ORDERS)).toBe(true);
    expect(hasPermission(vendorSession, Permissions.ADMIN_APPROVE_REJECT_SHOPS)).toBe(false);
  });

  it("should enforce strict branch access boundaries", () => {
    // Admin has access everywhere
    expect(hasBranchAccess(adminSession, "any-branch")).toBe(true);

    // Vendor has access to all branches in their shop
    expect(hasBranchAccess(vendorSession, "branch-99", "shop-101")).toBe(true);
    expect(hasBranchAccess(vendorSession, "branch-99", "other-shop")).toBe(false);

    // Staff only has access to assigned branches
    expect(hasBranchAccess(staffSession, "branch-1")).toBe(true);
    expect(hasBranchAccess(staffSession, "branch-99")).toBe(false);
  });

  it("should throw 403 when requireRole fails", () => {
    expect(() => requireRole(staffSession, UserRole.SystemAdmin)).toThrow("Forbidden");
    expect(() => requireRole(adminSession, UserRole.SystemAdmin, UserRole.SystemStaff)).not.toThrow();
  });

  it("should calculate correct role landing destinations", () => {
    expect(getRoleRedirectUrl(UserRole.SystemAdmin)).toBe("/admin");
    expect(getRoleRedirectUrl(UserRole.ShopOwner)).toBe("/vendor");
    expect(getRoleRedirectUrl(UserRole.Courier)).toBe("/delivery");
    expect(getRoleRedirectUrl(UserRole.Customer)).toBe("/");
    expect(getRoleDashboardUrl(UserRole.Customer)).toBe("/dashboard");
    expect(getRoleDashboardUrl(UserRole.SystemAdmin)).toBe("/admin");
    expect(getRoleDashboardUrl(UserRole.SystemStaff)).toBe("/admin");
    expect(getRoleDashboardUrl(UserRole.ShopOwner)).toBe("/vendor");
    expect(getRoleDashboardUrl(UserRole.ShopStaff)).toBe("/vendor");
    expect(getRoleDashboardUrl(UserRole.Courier)).toBe("/delivery");
  });
});
