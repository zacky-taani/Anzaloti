import { z } from "zod";
import prisma from "./prisma";

export const PLAN_BRANCH_LIMITS: Record<string, number> = {
  Starter: 1,
  Standard: 3,
  Premium: 10,
};

// Zod Schema for Branch Creation
export const BranchCreateSchema = z.object({
  name: z.string().min(2, "Magaca laanta waa khasab / Branch name is required (min 2 chars)"),
  branchCode: z.string().min(2).max(20).optional(),
  address: z.string().min(3, "Cinwaanka laanta waa khasab / Address is required"),
  city: z.string().default("Mogadishu"),
  district: z.string().optional(),
  phone: z.string().min(6, "Telefoonka laanta waa khasab / Valid phone number is required"),
  openingHours: z.string().optional(),
  gpsLat: z.number({ required_error: "GPS Latitude is mandatory for courier routing" })
    .min(-90)
    .max(90),
  gpsLng: z.number({ required_error: "GPS Longitude is mandatory for courier routing" })
    .min(-180)
    .max(180),
  managerId: z.string().optional(),
  isMain: z.boolean().default(false),
});

// Zod Schema for Branch Update
export const BranchUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  branchCode: z.string().min(2).max(20).optional(),
  address: z.string().min(3).optional(),
  city: z.string().optional(),
  district: z.string().optional(),
  phone: z.string().min(6).optional(),
  openingHours: z.string().optional(),
  gpsLat: z.number().min(-90).max(90).optional(),
  gpsLng: z.number().min(-180).max(180).optional(),
  managerId: z.string().optional().nullable(),
  isMain: z.boolean().optional(),
});

/**
 * Auto-generate branch code in format [SHOP-SLUG]-BR01, [SHOP-SLUG]-BR02
 * per Analysis.md §5.2 Decision #2
 */
export function generateBranchCode(shopSlug: string, existingCount: number): string {
  const prefix = shopSlug
    .replace(/[^a-zA-Z0-9]/g, "")
    .substring(0, 6)
    .toUpperCase() || "ANZ";
  const num = String(existingCount + 1).padStart(2, "0");
  return `${prefix}-BR${num}`;
}

/**
 * Check if a shop has reached its plan-based branch limit
 * per Analysis.md §5.2 Decision #1
 */
export async function checkBranchLimit(shopId: string, shopPlan: string): Promise<{
  allowed: boolean;
  currentCount: number;
  limit: number;
}> {
  const limit = PLAN_BRANCH_LIMITS[shopPlan] ?? 1;
  const currentCount = await prisma.branch.count({
    where: { shopId },
  });

  return {
    allowed: currentCount < limit,
    currentCount,
    limit,
  };
}
