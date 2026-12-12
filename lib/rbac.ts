import { UserRole, UserSession } from "../types";

/**
 * Standard RBAC Permission Keys
 * Derived from Analysis.md §11.2
 */
export const Permissions = {
  // Platform Staff (Admin Tier)
  ADMIN_VIEW_APPLICATIONS: "admin:view_applications",
  ADMIN_APPROVE_REJECT_SHOPS: "admin:approve_reject_shops",
  ADMIN_REQUEST_DOCUMENTS: "admin:request_documents",
  ADMIN_SUSPEND_SHOPS: "admin:suspend_shops",
  ADMIN_MANAGE_CATEGORIES: "admin:manage_categories",
  ADMIN_APPROVE_PRODUCTS: "admin:approve_products",
  ADMIN_MANAGE_COURIERS: "admin:manage_couriers",
  ADMIN_MEDIATE_DISPUTES: "admin:mediate_disputes",
  ADMIN_FINANCIAL_RECONCILIATION: "admin:financial_reconciliation",

  // Shop Staff (Shop Tier - Branch Scoped)
  SHOP_VIEW_BRANCH_ORDERS: "shop:view_branch_orders",
  SHOP_UPDATE_PREP_STATUS: "shop:update_prep_status",
  SHOP_PRINT_PACKING_SLIPS: "shop:print_packing_slips",
  SHOP_VIEW_BRANCH_STOCK: "shop:view_branch_stock",
  SHOP_ENTER_STOCK_COUNTS: "shop:enter_stock_counts",
  SHOP_RECEIVE_RESTOCKS: "shop:receive_restocks",
  SHOP_ADJUST_MINOR_STOCK: "shop:adjust_minor_stock",
  SHOP_DRAFT_PRODUCTS: "shop:draft_products",
  SHOP_VIEW_FINANCIALS: "shop:view_financials",

  // Delivery Courier Tier
  COURIER_TOGGLE_AVAILABILITY: "courier:toggle_availability",
  COURIER_ACCEPT_ROUTE: "courier:accept_route",
  COURIER_SUBMIT_DELIVERY_OTP: "courier:submit_delivery_otp",
  COURIER_CAPTURE_POD: "courier:capture_pod",
} as const;

export type PermissionKey = (typeof Permissions)[keyof typeof Permissions] | string;

/**
 * Check if a session has a given permission.
 * - SystemAdmin has all permissions.
 * - ShopOwner has all shop permissions within their shop.
 */
export function hasPermission(
  session: UserSession | null | undefined,
  permissionKey: PermissionKey
): boolean {
  if (!session) return false;

  // Super-admin has universal platform access
  if (session.role === UserRole.SystemAdmin) return true;

  // Shop Owner has all shop-scoped permissions
  if (session.role === UserRole.ShopOwner && permissionKey.startsWith("shop:")) {
    return true;
  }

  // Courier has all courier permissions
  if (session.role === UserRole.Courier && permissionKey.startsWith("courier:")) {
    return true;
  }

  // Check custom role permissions if attached
  // (In Phase 1, custom roles can attach permission arrays)
  return false;
}

/**
 * Check if user has access to a specific branch.
 * - SystemAdmin and SystemStaff have platform-wide access.
 * - ShopOwner has access to all branches of their shop.
 * - ShopStaff is strictly restricted to their assigned branchIds.
 */
export function hasBranchAccess(
  session: UserSession | null | undefined,
  branchId: string,
  targetShopId?: string
): boolean {
  if (!session) return false;

  if (session.role === UserRole.SystemAdmin || session.role === UserRole.SystemStaff) {
    return true;
  }

  if (session.role === UserRole.ShopOwner) {
    return !targetShopId || session.shopId === targetShopId;
  }

  if (session.role === UserRole.ShopStaff) {
    return Boolean(session.branchIds && session.branchIds.includes(branchId));
  }

  return false;
}

/**
 * Require one of the specified roles or throw 403 Forbidden error.
 */
export function requireRole(
  session: UserSession | null | undefined,
  ...allowedRoles: UserRole[]
): void {
  if (!session) {
    const error = new Error("Unauthorized: Authentication required");
    (error as unknown as { status: number }).status = 401;
    throw error;
  }

  if (!allowedRoles.includes(session.role)) {
    const error = new Error(`Forbidden: Role '${session.role}' is not authorized for this action`);
    (error as unknown as { status: number }).status = 403;
    throw error;
  }
}

/**
 * Return default landing URL for a role upon authentication
 */
export function getRoleRedirectUrl(role: UserRole): string {
  switch (role) {
    case UserRole.SystemAdmin:
    case UserRole.SystemStaff:
      return "/admin";
    case UserRole.ShopOwner:
    case UserRole.ShopStaff:
      return "/vendor";
    case UserRole.Courier:
      return "/delivery";
    case UserRole.Customer:
    default:
      return "/";
  }
}

export function getRoleDashboardUrl(role: UserRole): string {
  return role === UserRole.Customer ? "/dashboard" : getRoleRedirectUrl(role);
}
