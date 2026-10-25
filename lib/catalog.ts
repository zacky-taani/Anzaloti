import { z } from "zod";

/**
 * Auto-generate SKU per Analysis.md §6.2 Decision #1:
 * Pattern: [SHOP-PREFIX]-[CAT]-[PROD-ID]-[VAR-ID]
 * Enforced unique per shop
 */
export function generateVariantSku(
  shopSlug: string,
  categorySlug: string,
  productIndex: number,
  variantIndex: number
): string {
  const shopPart = shopSlug
    .replace(/[^a-zA-Z0-9]/g, "")
    .substring(0, 4)
    .toUpperCase() || "SHOP";
  const catPart = categorySlug
    .replace(/[^a-zA-Z0-9]/g, "")
    .substring(0, 3)
    .toUpperCase() || "GEN";
  const prodPart = String(productIndex).padStart(4, "0");
  const varPart = String(variantIndex + 1).padStart(2, "0");

  return `${shopPart}-${catPart}-${prodPart}-${varPart}`;
}

/**
 * Validate EAN-13 or UPC-A barcode checksum per Analysis.md §6.2 Decision #2
 */
export function isValidBarcode(barcode: string): boolean {
  if (!barcode) return true; // Optional
  const trimmed = barcode.trim();
  if (!/^\d{12,13}$/.test(trimmed)) return false;

  const digits = trimmed.split("").map(Number);
  const checkDigit = digits[digits.length - 1];

  let sum = 0;
  // In both EAN-13 and UPC-A, working backwards from digit before check digit:
  // Weight alternates: 3, 1, 3, 1, ...
  for (let i = digits.length - 2, weight = 3; i >= 0; i--, weight = weight === 3 ? 1 : 3) {
    sum += digits[i] * weight;
  }

  const calculatedCheck = (10 - (sum % 10)) % 10;
  return checkDigit === calculatedCheck;
}

/**
 * Detect if an edit contains "Important Fields" that mandate re-approval
 * per Analysis.md §4.3:
 * Name, price, description, images, category, condition
 * (Stock quantity updates bypass approval)
 */
export function hasImportantProductEdits(
  current: {
    nameEn: string;
    nameSo: string;
    descriptionEn?: string | null;
    descriptionSo?: string | null;
    condition: string;
    categoryId: string;
  },
  updated: {
    nameEn?: string;
    nameSo?: string;
    descriptionEn?: string | null;
    descriptionSo?: string | null;
    condition?: string;
    categoryId?: string;
    [key: string]: any;
  }
): boolean {
  if (updated.nameEn !== undefined && updated.nameEn !== current.nameEn) return true;
  if (updated.nameSo !== undefined && updated.nameSo !== current.nameSo) return true;
  if (updated.descriptionEn !== undefined && updated.descriptionEn !== current.descriptionEn) return true;
  if (updated.descriptionSo !== undefined && updated.descriptionSo !== current.descriptionSo) return true;
  if (updated.condition !== undefined && updated.condition !== current.condition) return true;
  if (updated.categoryId !== undefined && updated.categoryId !== current.categoryId) return true;
  return false;
}

// Zod schemas
export const CategoryCreateSchema = z.object({
  nameEn: z.string().min(2, "English category name required"),
  nameSo: z.string().min(2, "Somali category name required"),
  slug: z.string().min(2).optional(),
  parentId: z.string().optional().nullable(),
  requiresBatchExpiry: z.boolean().default(false),
  attributeSchema: z.string().optional(),
});

export const ProductVariantInputSchema = z.object({
  sku: z.string().optional(),
  barcode: z.string().optional().nullable(),
  price: z.number().positive("Price must be greater than 0"),
  compareAtPrice: z.number().positive().optional().nullable(),
  attributes: z.record(z.string()).optional(),
  isActive: z.boolean().default(true),
});

export const ProductCreateSchema = z.object({
  shopId: z.string().optional(),
  categoryId: z.string({ required_error: "Category is required" }),
  nameEn: z.string().min(2, "English product name required (min 2 chars)"),
  nameSo: z.string().min(2, "Somali product name required (min 2 chars)"),
  descriptionEn: z.string().optional(),
  descriptionSo: z.string().optional(),
  condition: z.enum(["New", "Refurbished", "Used"]).default("New"),
  variants: z.array(ProductVariantInputSchema).min(1, "At least one product variant is required"),
  images: z.array(z.string()).default([]), // image URLs
});
