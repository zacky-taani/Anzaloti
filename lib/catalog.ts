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

export type CategoryAttributeDefinition = {
  key: string;
  type: string;
  required: boolean;
  options: string[];
};

export function validateVariantAttributes(
  values: Record<string, string> | undefined,
  definitions: CategoryAttributeDefinition[]
): string | null {
  const attributes = values || {};
  const allowedKeys = new Set(definitions.map((definition) => definition.key));
  const unknownKey = Object.keys(attributes).find((key) => !allowedKeys.has(key));
  if (unknownKey) return `Unknown category attribute "${unknownKey}".`;

  for (const definition of definitions) {
    const value = attributes[definition.key]?.trim() || "";
    if (definition.required && !value) return `${definition.key} is required.`;
    if (!value) continue;
    if (definition.type === "select" && !definition.options.includes(value)) {
      return `${definition.key} must match one of the configured options.`;
    }
    if (definition.type === "number" && !Number.isFinite(Number(value))) {
      return `${definition.key} must be a valid number.`;
    }
    if (definition.type === "date") {
      const parsedDate = new Date(`${value}T00:00:00.000Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== value) {
        return `${definition.key} must be a valid date.`;
      }
    }
    if (definition.type === "boolean" && value !== "true" && value !== "false") {
      return `${definition.key} must be true or false.`;
    }
  }
  return null;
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
    variants?: { id: string; sku: string; barcode: string | null; price: number; compareAtPrice: number | null; attributes: Record<string, string>; isActive: boolean }[];
    images?: string[];
  },
  updated: {
    nameEn?: string;
    nameSo?: string;
    descriptionEn?: string | null;
    descriptionSo?: string | null;
    condition?: string;
    categoryId?: string;
    variants?: { id?: string; sku?: string; barcode?: string | null; price: number; compareAtPrice?: number | null; attributes?: Record<string, string>; isActive?: boolean }[];
    images?: string[];
    quantity?: number;
  }
): boolean {
  if (updated.nameEn !== undefined && updated.nameEn !== current.nameEn) return true;
  if (updated.nameSo !== undefined && updated.nameSo !== current.nameSo) return true;
  if (updated.descriptionEn !== undefined && updated.descriptionEn !== current.descriptionEn) return true;
  if (updated.descriptionSo !== undefined && updated.descriptionSo !== current.descriptionSo) return true;
  if (updated.condition !== undefined && updated.condition !== current.condition) return true;
  if (updated.categoryId !== undefined && updated.categoryId !== current.categoryId) return true;
  if (updated.variants !== undefined) {
    const currentVariants = (current.variants || []).map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      barcode: variant.barcode,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice,
      attributes: variant.attributes,
      isActive: variant.isActive,
    }));
    const updatedVariants = updated.variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku?.trim().toUpperCase(),
      barcode: variant.barcode || null,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice ?? null,
      attributes: variant.attributes || {},
      isActive: variant.isActive ?? true,
    }));
    if (JSON.stringify(currentVariants) !== JSON.stringify(updatedVariants)) return true;
  }
  if (updated.images !== undefined && JSON.stringify(updated.images) !== JSON.stringify(current.images || [])) return true;
  return false;
}

// Zod schemas
export const CategoryAttributeInputSchema = z.object({
  key: z.string().trim().min(1).max(60).regex(/^[a-z][a-z0-9_]*$/),
  labelEn: z.string().trim().min(1).max(120),
  labelSo: z.string().trim().min(1).max(120),
  type: z.enum(["text", "number", "select", "boolean", "date"]),
  required: z.boolean().default(false),
  options: z.array(z.string().trim().min(1).max(120)).max(50).default([]),
}).strict().superRefine((attribute, context) => {
  if (attribute.type === "select" && attribute.options.length === 0) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "Select attributes must define at least one option." });
  }
});

const CategoryAttributesSchema = z.array(CategoryAttributeInputSchema).max(100).superRefine((attributes, context) => {
  const keys = new Set<string>();
  for (const attribute of attributes) {
    if (keys.has(attribute.key)) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: `Duplicate category attribute key: ${attribute.key}.` });
    }
    keys.add(attribute.key);
  }
});

export const CategoryCreateSchema = z.object({
  nameEn: z.string().min(2, "English category name required"),
  nameSo: z.string().min(2, "Somali category name required"),
  slug: z.string().min(2).optional(),
  imageUrl: z.string().trim().max(2048).optional().nullable(),
  parentId: z.string().regex(/^[a-f\d]{24}$/i).optional().nullable(),
  requiresBatchExpiry: z.boolean().default(false),
  attributeSchema: z.string().max(10000).optional(),
  attributes: CategoryAttributesSchema.default([]),
});

export const CategoryUpdateSchema = z.object({
  nameEn: z.string().trim().min(2).max(120).optional(),
  nameSo: z.string().trim().min(2).max(120).optional(),
  parentId: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
  requiresBatchExpiry: z.boolean().optional(),
  attributes: CategoryAttributesSchema.optional(),
}).strict().refine((data) => Object.keys(data).length > 0, "At least one category field must be provided.");
export const ProductVariantInputSchema = z.object({
  sku: z.string().optional(),
  barcode: z.string().optional().nullable(),
  price: z.number().positive("Price must be greater than 0"),
  compareAtPrice: z.number().positive().optional().nullable(),
  attributes: z.record(z.string(), z.string()).optional(),
  isActive: z.boolean().default(true),
});

export const ProductCreateSchema = z.object({
  shopId: z.string().optional(),
  categoryId: z.string({ error: "Category is required" }),
  nameEn: z.string().min(2, "English product name required (min 2 chars)"),
  nameSo: z.string().min(2, "Somali product name required (min 2 chars)"),
  descriptionEn: z.string().optional(),
  descriptionSo: z.string().optional(),
  condition: z.enum(["New", "Refurbished", "Used"]).default("New"),
  variants: z.array(ProductVariantInputSchema).min(1, "At least one product variant is required"),
  images: z.array(z.string()).default([]), // image URLs
});

export const ProductVariantUpdateSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  sku: z.string().trim().min(1).max(100),
  barcode: z.string().trim().optional().nullable(),
  price: z.number().positive("Price must be greater than 0"),
  compareAtPrice: z.number().positive().optional().nullable(),
  attributes: z.record(z.string(), z.string()).optional(),
  isActive: z.boolean(),
}).strict();

export const ProductUpdateSchema = z.object({
  nameEn: z.string().trim().min(2).max(160).optional(),
  nameSo: z.string().trim().min(2).max(160).optional(),
  descriptionEn: z.string().trim().max(5000).optional().nullable(),
  descriptionSo: z.string().trim().max(5000).optional().nullable(),
  condition: z.enum(["New", "Refurbished", "Used"]).optional(),
  categoryId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  variants: z.array(ProductVariantUpdateSchema).min(1).optional(),
  images: z.array(z.string().trim().min(1).max(2048).refine((value) =>
    (value.startsWith("/") && !value.startsWith("//")) || /^https?:\/\//i.test(value),
  "Image must be a same-origin path or HTTP(S) URL.")).max(20).optional(),
}).strict();
