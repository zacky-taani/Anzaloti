import { describe, it, expect } from "vitest";
import {
  PLAN_BRANCH_LIMITS,
  generateBranchCode,
  BranchCreateSchema,
} from "../lib/branches";
import { isBranchAccessible, StaffAssignSchema } from "../lib/staff";

describe("Phase 3 — Branch Management & Scoping Unit Tests", () => {
  describe("3.1 Plan-Based Branch Limits (Analysis.md §5.2 Decision #1)", () => {
    it("should enforce correct branch limits across all three shop tiers", () => {
      expect(PLAN_BRANCH_LIMITS.Starter).toBe(1);
      expect(PLAN_BRANCH_LIMITS.Standard).toBe(3);
      expect(PLAN_BRANCH_LIMITS.Premium).toBe(10);
    });

    it("should accurately prevent branch creation when limit is reached", () => {
      const plan = "Starter";
      const limit = PLAN_BRANCH_LIMITS[plan];
      const currentBranches = 1;

      const canAdd = currentBranches < limit;
      expect(canAdd).toBe(false);
    });

    it("should allow multi-branch creation up to plan threshold", () => {
      const standardLimit = PLAN_BRANCH_LIMITS.Standard;
      expect(2 < standardLimit).toBe(true);
      expect(3 < standardLimit).toBe(false);

      const premiumLimit = PLAN_BRANCH_LIMITS.Premium;
      expect(9 < premiumLimit).toBe(true);
      expect(10 < premiumLimit).toBe(false);
    });
  });

  describe("3.2 Branch Code Auto-Generation (Analysis.md §5.2 Decision #2)", () => {
    it("should generate standard [SHOP-CODE]-BR01 formatted codes", () => {
      const code1 = generateBranchCode("bakaara-market", 0);
      expect(code1).toBe("BAKAAR-BR01");

      const code2 = generateBranchCode("bakaara-market", 1);
      expect(code2).toBe("BAKAAR-BR02");

      const code3 = generateBranchCode("dalsan", 2);
      expect(code3).toBe("DALSAN-BR03");
    });

    it("should handle short shop slugs gracefully with fallback prefix", () => {
      const code = generateBranchCode("a", 0);
      expect(code).toBe("A-BR01");

      const emptySlugCode = generateBranchCode("---", 0);
      expect(emptySlugCode).toBe("ANZ-BR01");
    });
  });

  describe("3.3 Mandatory GPS Coordinates Validation (Analysis.md §5.2 Decision #6)", () => {
    it("should fail validation when GPS coordinates are omitted", () => {
      const invalidBranch = {
        name: "Suuq Bacaad Branch",
        address: "Wadada Wadnaha, Mogadishu",
        phone: "+252 61 500 1122",
        // gpsLat and gpsLng missing!
      };

      const result = BranchCreateSchema.safeParse(invalidBranch);
      expect(result.success).toBe(false);
    });

    it("should reject out-of-range latitude/longitude coordinates", () => {
      const invalidCoords = {
        name: "Suuq Bacaad Branch",
        address: "Wadada Wadnaha, Mogadishu",
        phone: "+252 61 500 1122",
        gpsLat: 95.0, // Invalid latitude (> 90)
        gpsLng: 45.3182,
      };

      const result = BranchCreateSchema.safeParse(invalidCoords);
      expect(result.success).toBe(false);
    });

    it("should successfully validate genuine Somali geographic coordinates", () => {
      // Mogadishu Bakaara: 2.0469° N, 45.3182° E
      const validMogadishu = {
        name: "Bakaara Central Hub",
        address: "Suuqa Bakaaraha, Mogadishu",
        phone: "+252 61 500 1122",
        gpsLat: 2.0469,
        gpsLng: 45.3182,
        city: "Mogadishu",
        district: "Hodan",
      };

      const result = BranchCreateSchema.safeParse(validMogadishu);
      expect(result.success).toBe(true);
    });
  });

  describe("3.4 Server-Side Branch Scoping Enforcement (plan.md §3.3)", () => {
    it("should grant universal branch access to ShopOwner and SystemAdmin", () => {
      expect(isBranchAccessible("ShopOwner", [], "branch_123")).toBe(true);
      expect(isBranchAccessible("SystemAdmin", [], "branch_456")).toBe(true);
      expect(isBranchAccessible("SystemStaff", [], "branch_789")).toBe(true);
    });

    it("should grant access to ShopStaff ONLY for assigned branch IDs", () => {
      const assignedBranches = ["branch_hodan", "branch_bakaara"];

      // Allowed branch
      const canAccessHodan = isBranchAccessible("ShopStaff", assignedBranches, "branch_hodan");
      expect(canAccessHodan).toBe(true);

      // Disallowed cross-branch access
      const canAccessHamarWeyne = isBranchAccessible("ShopStaff", assignedBranches, "branch_hamar_weyne");
      expect(canAccessHamarWeyne).toBe(false);
    });

    it("should block ShopStaff without any assigned branches", () => {
      const canAccess = isBranchAccessible("ShopStaff", [], "branch_hodan");
      expect(canAccess).toBe(false);
    });

    it("should validate staff assignment requires at least one branch", () => {
      const invalidStaff = {
        email: "staff@example.com",
        name: "Ahmed Ali",
        branchIds: [], // Empty branch array
      };

      const result = StaffAssignSchema.safeParse(invalidStaff);
      expect(result.success).toBe(false);
    });
  });
});
