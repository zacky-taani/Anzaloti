import { z } from "zod";
import { NextResponse } from "next/server";
import { getAuthorizedSession } from "@/lib/api-auth";
import prisma from "@/lib/prisma";
import { UserRole } from "@/types";

export const PLATFORM_PERMISSIONS = [
  { key: "dashboard:view", label: "View platform dashboard", group: "Platform Operations" },
  { key: "shops:view", label: "View Applications", group: "Shop Governance" },
  { key: "shops:review", label: "Approve or reject shops", group: "Shop Governance" },
  { key: "shops:request_documents", label: "Request documents", group: "Shop Governance" },
  { key: "shops:suspend", label: "Suspend or unsuspend shops", group: "Shop Governance" },
  { key: "shops:close", label: "Permanently close shops", group: "Shop Governance" },
  { key: "catalog:manage_categories", label: "Manage categories and attributes", group: "Catalogue & QA" },
  { key: "catalog:approve_products", label: "Approve products and edits", group: "Catalogue & QA" },
  { key: "catalog:review_flagged", label: "Review flagged listings", group: "Catalogue & QA" },
  { key: "fleet:view", label: "View live delivery map", group: "Logistics & Fleet" },
  { key: "fleet:manage_couriers", label: "Manage couriers", group: "Logistics & Fleet" },
  { key: "fleet:reassign", label: "Reassign deliveries", group: "Logistics & Fleet" },
  { key: "fleet:review_proof", label: "Review delivery proof", group: "Logistics & Fleet" },
  { key: "disputes:mediate", label: "Mediate disputes", group: "Dispute Resolution" },
  { key: "disputes:rule", label: "Rule on claims", group: "Dispute Resolution" },
  { key: "refunds:authorize", label: "Authorize refunds", group: "Dispute Resolution" },
  { key: "disputes:hold_funds", label: "Hold disputed funds", group: "Dispute Resolution" },
  { key: "finance:view_ledger", label: "View transaction ledgers", group: "Financial Controls" },
  { key: "payments:verify", label: "Verify manual payments", group: "Financial Controls" },
  { key: "finance:review_payouts", label: "Review payout batches", group: "Financial Controls" },
  { key: "finance:reconcile", label: "Execute gateway reconciliation", group: "Financial Controls" },
  { key: "support:view_orders", label: "View order statuses", group: "User Support" },
  { key: "support:resend_notifications", label: "Resend OTP or notifications", group: "User Support" },
  { key: "support:manage_tickets", label: "Manage support tickets", group: "User Support" },
] as const;

export type PlatformPermission = typeof PLATFORM_PERMISSIONS[number]["key"];

export const PlatformStaffRoleSchema = z.object({
  name: z.string().trim().min(2).max(80),
  permissions: z.array(z.enum(PLATFORM_PERMISSIONS.map((permission) => permission.key) as [PlatformPermission, ...PlatformPermission[]])).min(1),
}).strict();

export async function getPlatformStaffSession(...permissions: PlatformPermission[]) {
  const auth = await getAuthorizedSession(UserRole.SystemAdmin, UserRole.SystemStaff);
  if ("response" in auth) return auth;

  const user = await prisma.user.findUnique({
    where: { id: auth.session.user.id },
    select: {
      isActive: true,
      twoFactorEnabled: true,
      platformStaffRole: { select: { permissions: true } },
    },
  });
  if (!user?.isActive || !user.twoFactorEnabled || !auth.session.user.twoFactorVerified) {
    return {
      response: NextResponse.json(
        { success: false, error: "Complete two-factor authentication setup before using platform operations." },
        { status: 403 }
      ),
    };
  }
  if (auth.session.user.role === UserRole.SystemAdmin) return auth;

  const assigned = user?.platformStaffRole?.permissions || [];
  if (!user?.isActive || !permissions.every((permission) => assigned.includes(permission))) {
    return {
      response: NextResponse.json(
        { success: false, error: "Your platform staff role does not allow this action." },
        { status: 403 }
      ),
    };
  }
  return auth;
}
