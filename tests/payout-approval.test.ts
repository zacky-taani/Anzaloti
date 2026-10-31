import { describe, expect, it } from "vitest";
import { canApproveHighValuePayout, requiresDualAdminApproval } from "../lib/payout-approval";
import { UserRole } from "../types";

describe("high-value payout approval policy", () => {
  it("requires a distinct System Admin for batches above $1,000", () => {
    expect(requiresDualAdminApproval(1000)).toBe(false);
    expect(requiresDualAdminApproval(1000.01)).toBe(true);
    expect(canApproveHighValuePayout(1001, "creator", "reviewer", UserRole.SystemAdmin)).toBe(true);
    expect(canApproveHighValuePayout(1001, "creator", "creator", UserRole.SystemAdmin)).toBe(false);
    expect(canApproveHighValuePayout(1001, "creator", "staff", UserRole.SystemStaff)).toBe(false);
  });

  it("does not impose the dual-admin rule on ordinary batches", () => {
    expect(canApproveHighValuePayout(1000, "creator", "creator", UserRole.SystemStaff)).toBe(true);
  });
});
