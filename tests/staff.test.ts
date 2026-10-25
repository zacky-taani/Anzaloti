import { describe, expect, it } from "vitest";
import { CustomRoleCreateSchema, SHOP_PERMISSIONS, isBranchAccessible } from "../lib/staff";

describe("shop staff roles and branch scope", () => {
  it("accepts only permissions defined by the shop permission matrix", () => {
    const validPermission = SHOP_PERMISSIONS[0].key;
    expect(CustomRoleCreateSchema.safeParse({
      name: "Order team",
      permissions: [validPermission],
    }).success).toBe(true);
    expect(CustomRoleCreateSchema.safeParse({
      name: "Escalated role",
      permissions: ["platform:manage"],
    }).success).toBe(false);
  });

  it("requires a non-empty role name and permissions", () => {
    expect(CustomRoleCreateSchema.safeParse({ name: "x", permissions: [] }).success).toBe(false);
    expect(CustomRoleCreateSchema.safeParse({ name: " ", permissions: [SHOP_PERMISSIONS[0].key] }).success).toBe(false);
  });

  it("restricts staff to assigned branches", () => {
    expect(isBranchAccessible("ShopStaff", ["branch-a"], "branch-a")).toBe(true);
    expect(isBranchAccessible("ShopStaff", ["branch-a"], "branch-b")).toBe(false);
    expect(isBranchAccessible("ShopStaff", [], "branch-a")).toBe(false);
  });
});
