import { z } from "zod";
import prisma from "./prisma";

// All standardized shop-level permissions for 2-Tier RBAC per Analysis.md §3.2 & brand.md §5.4
export const SHOP_PERMISSIONS = [
  { key: "orders:view", label: "View Orders", group: "Orders" },
  { key: "orders:process", label: "Process & Accept Orders", group: "Orders" },
  { key: "orders:pack", label: "Pack & Label Orders", group: "Orders" },
  { key: "orders:handoff", label: "Handoff to Courier", group: "Orders" },
  { key: "orders:cancel", label: "Cancel Orders", group: "Orders" },
  { key: "inventory:view", label: "View Inventory Levels", group: "Inventory" },
  { key: "inventory:restock", label: "Record Inbound Restock", group: "Inventory" },
  { key: "inventory:transfer", label: "Initiate Branch Transfers", group: "Inventory" },
  { key: "inventory:adjust", label: "Adjust / Write-off Stock", group: "Inventory" },
  { key: "catalog:create", label: "Create Products", group: "Catalog" },
  { key: "catalog:edit", label: "Edit Product Details", group: "Catalog" },
  { key: "staff:view", label: "View Branch Staff", group: "Staff" },
] as const;

export type ShopPermissionKey = typeof SHOP_PERMISSIONS[number]["key"];

export const DEFAULT_ROLE_TEMPLATES = [
  {
    name: "Branch Manager",
    permissions: [
      "orders:view",
      "orders:process",
      "orders:pack",
      "orders:handoff",
      "inventory:view",
      "inventory:restock",
      "inventory:transfer",
      "inventory:adjust",
      "staff:view",
    ],
  },
  {
    name: "Order Picker & Packer",
    permissions: ["orders:view", "orders:process", "orders:pack", "orders:handoff", "inventory:view"],
  },
  {
    name: "Inventory Specialist",
    permissions: [
      "inventory:view",
      "inventory:restock",
      "inventory:transfer",
      "inventory:adjust",
    ],
  },
];

// Zod schema for inviting/assigning a staff member
export const StaffAssignSchema = z.object({
  email: z.string().email("Valid staff email required"),
  name: z.string().min(2, "Staff name required"),
  phone: z.string().optional(),
  customRoleId: z.string().optional(),
  branchIds: z.array(z.string()).min(1, "Staff must be assigned to at least one branch"),
});

// Zod schema for creating a custom shop role
export const CustomRoleCreateSchema = z.object({
  name: z.string().trim().min(2, "Role name required (min 2 chars)").max(80),
  permissions: z.array(z.string()).min(1, "Select at least 1 permission for this role")
    .refine((permissions) => permissions.every((permission) =>
      SHOP_PERMISSIONS.some((available) => available.key === permission)
    ), "One or more permissions are invalid"),
});

/**
 * Server-side branch scoping enforcement
 * per plan.md §3.3:
 * "All queries for ShopStaff filter by branchIds; cross-branch access returns 403"
 */
export function isBranchAccessible(
  userRole: string,
  userBranchIds: string[] | undefined,
  targetBranchId: string
): boolean {
  // SystemAdmin, SystemStaff, and ShopOwner have universal access
  if (userRole === "SystemAdmin" || userRole === "SystemStaff" || userRole === "ShopOwner") {
    return true;
  }

  // ShopStaff is strictly restricted to their assigned branches
  if (userRole === "ShopStaff") {
    if (!userBranchIds || userBranchIds.length === 0) {
      return false;
    }
    return userBranchIds.includes(targetBranchId);
  }

  return false;
}
