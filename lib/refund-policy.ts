export type RefundAction = "approve" | "reject" | "complete";
export type RefundStatus = "Pending" | "Approved" | "Rejected" | "Completed" | "Failed";

export function getRefundActionTransition(
  status: string,
  action: RefundAction,
): { expectedStatus: RefundStatus; nextStatus: RefundStatus } | null {
  if (action === "approve" && status === "Pending") {
    return { expectedStatus: "Pending", nextStatus: "Approved" };
  }
  if (action === "reject" && status === "Pending") {
    return { expectedStatus: "Pending", nextStatus: "Rejected" };
  }
  if (action === "complete" && status === "Approved") {
    return { expectedStatus: "Approved", nextStatus: "Completed" };
  }
  return null;
}
