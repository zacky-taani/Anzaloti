import { UserRole } from "@/types";
import type { VendorAccess } from "@/lib/vendor-access";

export type VendorOrderScopeResult =
  | { where: { shopId: string; branchId?: string | { in: string[] } } }
  | { error: string; status: 403 | 404 };

export function getVendorOrderScope(
  role: UserRole.ShopOwner | UserRole.ShopStaff,
  access: VendorAccess,
  queryShopId?: string | null,
  branchId?: string | null,
): VendorOrderScopeResult {
  if (queryShopId && queryShopId !== access.shopId) {
    return { error: "Shop access denied", status: 403 };
  }
  if (role === UserRole.ShopOwner && !access.isOwner) {
    return { error: "Shop access denied", status: 403 };
  }
  if (role === UserRole.ShopStaff && access.isOwner) {
    return { error: "Order access denied.", status: 403 };
  }
  if (branchId && !access.branchIds.includes(branchId)) {
    return { error: "Branch not found.", status: 404 };
  }
  return {
    where: {
      shopId: access.shopId,
      ...(role === UserRole.ShopStaff
        ? { branchId: branchId || { in: access.branchIds } }
        : branchId ? { branchId } : {}),
    },
  };
}
