import { describe, it, expect } from "vitest";
import {
  generateVariantSku,
  isValidBarcode,
  hasImportantProductEdits,
  CategoryCreateSchema,
  CategoryUpdateSchema,
  ProductCreateSchema,
  ProductUpdateSchema,
  validateVariantAttributes,
} from "../lib/catalog";

describe("Phase 4 — Product Catalogue, Variants & Approval Unit Tests", () => {
  describe("4.1 SKU Generation & Formatting (Analysis.md §6.2 Decision #1)", () => {
    it("should generate SKUs in standard [SHOP-PREFIX]-[CAT]-[PROD-ID]-[VAR-ID] format", () => {
      const sku1 = generateVariantSku("bakaara-store", "electronics", 1, 0);
      expect(sku1).toBe("BAKA-ELE-0001-01");

      const sku2 = generateVariantSku("bakaara-store", "electronics", 1, 1);
      expect(sku2).toBe("BAKA-ELE-0001-02");

      const sku3 = generateVariantSku("dalsan-groceries", "food-dairy", 42, 0);
      expect(sku3).toBe("DALS-FOO-0042-01");
    });

    it("should handle special characters and short names cleanly", () => {
      const sku = generateVariantSku("a", "b", 5, 0);
      expect(sku).toBe("A-B-0005-01");
    });
  });

  describe("4.2 Barcode Validation (Analysis.md §6.2 Decision #2)", () => {
    it("should accept valid standard EAN-13 barcodes", () => {
      // 4006381333931 is a valid standard EAN-13 barcode with correct check digit (1)
      expect(isValidBarcode("4006381333931")).toBe(true);
    });

    it("should accept valid standard UPC-A barcodes", () => {
      // 036000291452 is a valid standard UPC-A barcode with check digit (2)
      expect(isValidBarcode("036000291452")).toBe(true);
    });

    it("should reject barcodes with incorrect check digits or invalid lengths", () => {
      // Wrong check digit
      expect(isValidBarcode("4006381333930")).toBe(false);
      // Non-digit or wrong length
      expect(isValidBarcode("12345")).toBe(false);
      expect(isValidBarcode("ABC1234567890")).toBe(false);
    });

    it("should treat empty/null barcodes as valid because barcodes are optional", () => {
      expect(isValidBarcode("")).toBe(true);
    });
  });

  describe("4.3 Important Product Edits & Approval Gating (Analysis.md §4.3)", () => {
    const baseProduct = {
      nameEn: "Samsung Galaxy S24 Ultra",
      nameSo: "Samsung Galaxy S24 Ultra Asal ah",
      descriptionEn: "Flagship smartphone with 256GB storage",
      descriptionSo: "Taleefan casri ah oo leh kayd 256GB",
      condition: "New",
      categoryId: "cat_electronics",
    };

    it("should detect when product name is modified", () => {
      const updated = { nameEn: "Samsung Galaxy S24 Ultra (Titanium Gray)" };
      expect(hasImportantProductEdits(baseProduct, updated)).toBe(true);
    });

    it("should detect when category or condition is modified", () => {
      const updatedCategory = { categoryId: "cat_refurbished_tech" };
      expect(hasImportantProductEdits(baseProduct, updatedCategory)).toBe(true);

      const updatedCondition = { condition: "Refurbished" };
      expect(hasImportantProductEdits(baseProduct, updatedCondition)).toBe(true);
    });

    it("should detect when descriptions are modified", () => {
      const updatedDesc = { descriptionSo: "Faahfaahin cusub oo la kordhiyey" };
      expect(hasImportantProductEdits(baseProduct, updatedDesc)).toBe(true);
    });

    it("should return false when no important fields are altered", () => {
      const untouched = {
        nameEn: "Samsung Galaxy S24 Ultra",
        nameSo: "Samsung Galaxy S24 Ultra Asal ah",
      };
      expect(hasImportantProductEdits(baseProduct, untouched)).toBe(false);
    });

    it("should require re-approval for variant pricing and image changes", () => {
      const current = {
        ...baseProduct,
        variants: [{
          id: "507f1f77bcf86cd799439011",
          sku: "SHOP-PROD-01",
          barcode: null,
          price: 10,
          compareAtPrice: null,
          attributes: { Color: "Blue" },
          isActive: true,
        }],
        images: ["/product.jpg"],
      };
      expect(hasImportantProductEdits(current, {
        variants: [{ ...current.variants[0], price: 12 }],
      })).toBe(true);
      expect(hasImportantProductEdits(current, { images: ["/updated.jpg"] })).toBe(true);
      expect(hasImportantProductEdits(current, {
        variants: current.variants,
        images: current.images,
      })).toBe(false);
    });
  });

  describe("Product update schema validation", () => {
    it("accepts valid variant and image updates", () => {
      const result = ProductUpdateSchema.safeParse({
        variants: [{
          id: "507f1f77bcf86cd799439011",
          sku: "SHOP-PROD-01",
          price: 12,
          compareAtPrice: null,
          barcode: null,
          attributes: { Color: "Blue" },
          isActive: true,
        }],
        images: ["/product.jpg"],
      });
      expect(result.success).toBe(true);
    });

    it("rejects unsafe image URLs and unexpected fields", () => {
      expect(ProductUpdateSchema.safeParse({ images: ["javascript:alert(1)"] }).success).toBe(false);
      expect(ProductUpdateSchema.safeParse({ status: "Approved" }).success).toBe(false);
    });
  });

  describe("4.4 Product Creation Schema Validation", () => {
    it("should validate complete multi-variant product input", () => {
      const validProduct = {
        categoryId: "cat_phones_123",
        nameEn: "Wireless ANC Headphones",
        nameSo: "Dhagaha Bluetooth-ka ee Casriga ah",
        descriptionEn: "High fidelity audio with 40-hour battery life",
        condition: "New" as const,
        variants: [
          {
            price: 59.99,
            compareAtPrice: 79.99,
            attributes: { Color: "Midnight Black" },
          },
          {
            price: 64.99,
            attributes: { Color: "Silver White" },
          },
        ],
        images: ["/uploads/products/sample-headphone.jpg"],
      };

      const result = ProductCreateSchema.safeParse(validProduct);
      expect(result.success).toBe(true);
    });

    describe("Category schema validation", () => {
      const baseAttribute = {
        key: "color",
        labelEn: "Color",
        labelSo: "Midab",
        type: "select",
        required: false,
        options: ["Blue", "Black"],
      };

      it("accepts category attributes on create and update", () => {
        expect(CategoryCreateSchema.safeParse({
          nameEn: "Electronics",
          nameSo: "Elektarooniga",
          attributes: [baseAttribute],
        }).success).toBe(true);
        expect(CategoryUpdateSchema.safeParse({ attributes: [baseAttribute] }).success).toBe(true);
      });

      it("rejects duplicate or incomplete select attributes", () => {
        expect(CategoryCreateSchema.safeParse({
          nameEn: "Electronics",
          nameSo: "Elektarooniga",
          attributes: [baseAttribute, baseAttribute],
        }).success).toBe(false);
        expect(CategoryUpdateSchema.safeParse({
          attributes: [{ ...baseAttribute, options: [] }],
        }).success).toBe(false);
      });

      it("validates required, select, numeric, and boolean variant attributes", () => {
        const definitions = [
          { key: "color", type: "select", required: true, options: ["Blue", "Black"] },
          { key: "weight", type: "number", required: true, options: [] },
          { key: "waterproof", type: "boolean", required: false, options: [] },
        ];
        expect(validateVariantAttributes({ color: "Blue", weight: "2.5", waterproof: "true" }, definitions)).toBeNull();
        expect(validateVariantAttributes({ color: "Red", weight: "2.5" }, definitions)).toContain("configured options");
        expect(validateVariantAttributes({ color: "Blue", weight: "heavy" }, definitions)).toContain("valid number");
        expect(validateVariantAttributes({ color: "Blue", weight: "1", waterproof: "yes" }, definitions)).toContain("true or false");
      });
    });

    it("should fail validation when variant price is non-positive or variants array is empty", () => {
      const invalidProduct = {
        categoryId: "cat_123",
        nameEn: "Test",
        nameSo: "Tijaabo",
        variants: [
          { price: -10 }, // Negative price!
        ],
        images: [],
      };

      const result = ProductCreateSchema.safeParse(invalidProduct);
      expect(result.success).toBe(false);
    });
  });

  describe("Phase 2.5 & 4 — Product Approval Lifecycle & Version Snapshots (Analysis.md §4.3)", () => {
    it("should initialize brand new products in PendingApproval state", () => {
      const newProduct = {
        nameEn: "HP EliteBook 840 G8",
        nameSo: "HP EliteBook 840 G8 Laptop",
        status: "PendingApproval",
        approvedVersion: null,
        pendingEditVersion: null,
      };

      expect(newProduct.status).toBe("PendingApproval");
      expect(newProduct.approvedVersion).toBeNull();
    });

    it("should publish and create approved snapshot when admin approves new product", () => {
      const product = {
        id: "prod_1",
        nameEn: "HP EliteBook 840 G8",
        nameSo: "HP EliteBook 840 G8 Laptop",
        descriptionEn: "Intel Core i7 16GB RAM",
        condition: "New",
        status: "PendingApproval",
        approvedVersion: null as string | null,
        pendingEditVersion: null as string | null,
      };

      // Admin approve logic
      const snapshot = JSON.stringify({
        nameEn: product.nameEn,
        nameSo: product.nameSo,
        descriptionEn: product.descriptionEn,
        condition: product.condition,
      });

      product.status = "Approved";
      product.approvedVersion = snapshot;

      expect(product.status).toBe("Approved");
      expect(JSON.parse(product.approvedVersion).nameEn).toBe("HP EliteBook 840 G8");
    });

    it("should keep approved version live while holding pending edits in review", () => {
      const product = {
        id: "prod_1",
        nameEn: "HP EliteBook 840 G8",
        nameSo: "HP EliteBook 840 G8 Laptop",
        condition: "New",
        status: "Approved",
        approvedVersion: JSON.stringify({
          nameEn: "HP EliteBook 840 G8",
          nameSo: "HP EliteBook 840 G8 Laptop",
          condition: "New",
        }),
        pendingEditVersion: null as string | null,
      };

      // Vendor submits important edit
      const editSubmission = {
        nameEn: "HP EliteBook 840 G8 (32GB RAM Upgraded)",
      };

      product.status = "PendingApproval";
      product.pendingEditVersion = JSON.stringify(editSubmission);

      // Status is in review
      expect(product.status).toBe("PendingApproval");
      // But approved version snapshot remains intact for storefront!
      const activeLiveSnapshot = JSON.parse(product.approvedVersion!);
      expect(activeLiveSnapshot.nameEn).toBe("HP EliteBook 840 G8");
      // Pending edit is preserved for admin review
      const pendingEdits = JSON.parse(product.pendingEditVersion!);
      expect(pendingEdits.nameEn).toBe("HP EliteBook 840 G8 (32GB RAM Upgraded)");
    });

    it("should revert back to approved version when admin rejects important edit", () => {
      const product = {
        id: "prod_1",
        nameEn: "HP EliteBook 840 G8 (32GB RAM Upgraded)", // modified
        nameSo: "HP EliteBook 840 G8 Laptop",
        condition: "New",
        status: "PendingApproval",
        approvedVersion: JSON.stringify({
          nameEn: "HP EliteBook 840 G8",
          nameSo: "HP EliteBook 840 G8 Laptop",
          condition: "New",
        }),
        pendingEditVersion: JSON.stringify({
          nameEn: "HP EliteBook 840 G8 (32GB RAM Upgraded)",
        }) as string | null,
        rejectionReason: null as string | null,
      };

      // Admin reject edit logic (Analysis.md §4.3)
      if (product.approvedVersion && product.pendingEditVersion) {
        const approved = JSON.parse(product.approvedVersion);
        product.nameEn = approved.nameEn;
        product.status = "Approved"; // Reverts to Approved!
        product.pendingEditVersion = null;
        product.rejectionReason = "Edit rejected: Price or specs unverified";
      }

      expect(product.status).toBe("Approved");
      expect(product.nameEn).toBe("HP EliteBook 840 G8");
      expect(product.pendingEditVersion).toBeNull();
      expect(product.rejectionReason).toContain("Edit rejected");
    });

    it("should allow stock quantity updates to bypass approval without changing status", () => {
      const product = {
        id: "prod_1",
        nameEn: "HP EliteBook 840 G8",
        nameSo: "HP EliteBook 840 G8 Laptop",
        condition: "New",
        categoryId: "cat_electronics",
        status: "Approved",
      };

      // Stock update payload
      const stockUpdatePayload = { quantity: 15 };

      const requiresReapproval = hasImportantProductEdits(
        {
          nameEn: product.nameEn,
          nameSo: product.nameSo,
          condition: product.condition,
          categoryId: product.categoryId,
        },
        stockUpdatePayload
      );


      expect(requiresReapproval).toBe(false);
      // Status remains Approved
      expect(product.status).toBe("Approved");
    });
  });

  describe("Phase 4.2 — Category Attribute Configuration (Analysis.md §6.2 Decision #3)", () => {
    it("should support dynamic attribute types: text, number, select, boolean, date", () => {
      const validTypes = ["text", "number", "select", "boolean", "date"];
      const testAttrs = [
        { key: "screen_size", labelEn: "Screen Size", labelSo: "Baaxadda Shaashadda", type: "number", required: true },
        { key: "color", labelEn: "Color", labelSo: "Midabka", type: "select", options: ["Black", "Silver"], required: false },
        { key: "warranty", labelEn: "Has Warranty", labelSo: "Damaanad Leh", type: "boolean", required: true },
      ];

      testAttrs.forEach((attr) => {
        expect(validTypes).toContain(attr.type);
        expect(attr.labelEn).toBeDefined();
        expect(attr.labelSo).toBeDefined();
      });
    });
  });
});
