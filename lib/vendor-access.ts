import prisma from "@/lib/prisma";
import { UserRole } from "@/types";

export type VendorAccess = {
  userId: string;
  shopId: string;
  isOwner: boolean;
  branchIds: string[];
  permissions: string[];
};

export async function getVendorAccess(userId: string): Promise<VendorAccess | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, shopId: true },
  });
  if (!user) return null;

  if (user.role === UserRole.ShopOwner) {
    const shop = await prisma.shop.findFirst({
      where: { ownerId: user.id, ...(user.shopId ? { id: user.shopId } : {}) },
      select: { id: true },
    });
    if (!shop) return null;
    const branches = await prisma.branch.findMany({ where: { shopId: shop.id }, select: { id: true } });
    return {
      userId: user.id,
      shopId: shop.id,
      isOwner: true,
      branchIds: branches.map((branch) => branch.id),
      permissions: [],
    };
  }

  if (user.role !== UserRole.ShopStaff) return null;
  const assignment = await prisma.shopStaff.findFirst({
    where: { userId: user.id, isActive: true },
    select: {
      shopId: true,
      branchIds: true,
      customRole: { select: { shopId: true, permissions: true } },
    },
  });
  if (!assignment) return null;
  const branches = await prisma.branch.findMany({
    where: { shopId: assignment.shopId, id: { in: assignment.branchIds } },
    select: { id: true },
  });
  const roleIsOwnedByShop = assignment.customRole?.shopId === assignment.shopId;
  return {
    userId: user.id,
    shopId: assignment.shopId,
    isOwner: false,
    branchIds: branches.map((branch) => branch.id),
    permissions: roleIsOwnedByShop ? assignment.customRole?.permissions ?? [] : [],
  };
}

export function hasVendorPermission(access: VendorAccess, permission: string): boolean {
  return access.isOwner || access.permissions.includes(permission);
}

export function canAccessVendorBranch(access: VendorAccess, branchId: string): boolean {
  return access.branchIds.includes(branchId);
}
