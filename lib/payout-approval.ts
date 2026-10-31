import { UserRole } from "@/types";

export function requiresDualAdminApproval(amount: number): boolean {
  return amount > 1000;
}

export function canApproveHighValuePayout(
  amount: number,
  batchCreatorId: string,
  approverId: string,
  approverRole: UserRole,
): boolean {
  return !requiresDualAdminApproval(amount) ||
    (approverRole === UserRole.SystemAdmin && batchCreatorId !== approverId);
}
