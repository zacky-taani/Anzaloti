import { describe, it, expect } from "vitest";
import {
  evaluateTrustBadges,
  calculateCartGroups,
  calculateCommissions,
  CheckoutInputSchema,
  isValidOrderTransition,
  isOrderExpired,
  isEligibleForAutoCompletion,
  generateOrderNumber,
  generatePaymentReference,
  generateDeliveryOtp,
  COMMISSION_RATES,
  DEFAULT_DELIVERY_FEE,
  CartItemInput,
} from "../lib/marketplace";
import { isEligibleForPayoutRelease, isEligibleForPayoutRequest } from "../lib/payout-policy";
import { getRefundActionTransition } from "../lib/refund-policy";

describe("Phase 6: Trust Badges Evaluation", () => {
  it("should evaluate Verified Merchant only for Approved shops", () => {
    const pendingShop = evaluateTrustBadges({ status: "Pending" });
    expect(pendingShop.isVerifiedMerchant).toBe(false);

    const approvedShop = evaluateTrustBadges({ status: "Approved" });
    expect(approvedShop.isVerifiedMerchant).toBe(true);
  });

  it("should evaluate Official Store flag", () => {
    const regular = evaluateTrustBadges({ status: "Approved", isOfficial: false });
    expect(regular.isOfficialStore).toBe(false);

    const official = evaluateTrustBadges({ status: "Approved", isOfficial: true });
    expect(official.isOfficialStore).toBe(true);
  });

  it("should evaluate Anzaloti Express flag", () => {
    const express = evaluateTrustBadges({ status: "Approved", hasExpressDelivery: true });
    expect(express.isAnzalotiExpress).toBe(true);
  });

  it("should evaluate Top Rated Seller criteria (rating >= 4.8, >=100 orders, <1% disputes)", () => {
    // Exactly qualifies
    const topRated = evaluateTrustBadges({
      status: "Approved",
      rating: 4.9,
      totalOrders: 150,
      disputeCount: 1, // 1/150 = 0.0066 (< 0.01)
    });
    expect(topRated.isTopRatedSeller).toBe(true);

    // High rating but not enough orders
    const lowOrders = evaluateTrustBadges({
      status: "Approved",
      rating: 5.0,
      totalOrders: 50,
      disputeCount: 0,
    });
    expect(lowOrders.isTopRatedSeller).toBe(false);

    // Enough orders but dispute rate too high (2/100 = 2%)
    const highDisputes = evaluateTrustBadges({
      status: "Approved",
      rating: 4.85,
      totalOrders: 100,
      disputeCount: 2,
    });
    expect(highDisputes.isTopRatedSeller).toBe(false);
  });
});

describe("Phase 6: Multi-Shop Cart Grouping & Calculations", () => {
  const items: CartItemInput[] = [
    {
      productVariantId: "var_1",
      shopId: "shop_bakaara",
      shopName: "Bakaara Fresh",
      branchId: "branch_b1",
      productName: "Fresh Somali Bananas (1kg)",
      quantity: 3,
      unitPrice: 2.0, // Subtotal: 6.00
      deliveryMethod: "Anzaloti-Delivery",
    },
    {
      productVariantId: "var_2",
      shopId: "shop_bakaara",
      shopName: "Bakaara Fresh",
      branchId: "branch_b1",
      productName: "Fresh Mangoes (1kg)",
      quantity: 2,
      unitPrice: 3.5, // Subtotal: 7.00
      deliveryMethod: "Anzaloti-Delivery",
    },
    {
      productVariantId: "var_3",
      shopId: "shop_dalsan",
      shopName: "Dalsan Organics",
      branchId: "branch_d1",
      productName: "Somali Camel Milk (1L)",
      quantity: 1,
      unitPrice: 4.5, // Subtotal: 4.50
      deliveryMethod: "Pickup",
    },
  ];

  it("should correctly group cart items by shop and delivery method", () => {
    const result = calculateCartGroups(items);

    expect(result.shopGroups.length).toBe(2);

    const bakaaraGroup = result.shopGroups.find((g) => g.shopId === "shop_bakaara")!;
    expect(bakaaraGroup).toBeDefined();
    expect(bakaaraGroup.items.length).toBe(2);
    expect(bakaaraGroup.itemCount).toBe(5);
    expect(bakaaraGroup.subtotal).toBe(13.0); // 3*2 + 2*3.5 = 6 + 7 = 13.00
    expect(bakaaraGroup.deliveryFee).toBe(DEFAULT_DELIVERY_FEE);
    expect(bakaaraGroup.shopTotal).toBe(15.5);

    const dalsanGroup = result.shopGroups.find((g) => g.shopId === "shop_dalsan")!;
    expect(dalsanGroup).toBeDefined();
    expect(dalsanGroup.subtotal).toBe(4.5);
    expect(dalsanGroup.deliveryFee).toBe(0.0); // Pickup has zero delivery fee
    expect(dalsanGroup.shopTotal).toBe(4.5);

    expect(result.totalItemCount).toBe(6);
    expect(result.totalSubtotal).toBe(17.5);
    expect(result.totalDeliveryFee).toBe(2.5);
    expect(result.grandTotal).toBe(20.0);
  });

  describe("Checkout input validation", () => {
    it("accepts order identifiers while ignoring client-supplied prices and shop details", () => {
      const parsed = CheckoutInputSchema.safeParse({
        customerName: "Test Customer",
        contactPhone: "+252612345678",
        shippingAddress: "Mogadishu",
        items: [{
          productVariantId: "507f1f77bcf86cd799439011",
          shopId: "507f1f77bcf86cd799439012",
          branchId: "507f1f77bcf86cd799439013",
          quantity: 2,
          unitPrice: 0.01,
          productName: "Forged product name",
          deliveryMethod: "Pickup",
        }],
      });

      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.items[0]).not.toHaveProperty("unitPrice");
        expect(parsed.data.items[0]).not.toHaveProperty("shopId");
        expect(parsed.data.items[0]).not.toHaveProperty("productName");
      }
    });

    it("rejects malformed identifiers and excessive quantities", () => {
      const base = {
        customerName: "Test Customer",
        contactPhone: "+252612345678",
        shippingAddress: "Mogadishu",
        items: [{
          productVariantId: "not-an-object-id",
          branchId: "507f1f77bcf86cd799439013",
          quantity: 100,
        }],
      };
      expect(CheckoutInputSchema.safeParse(base).success).toBe(false);
    });
  });
});

describe("Phase 8: Commission & Vendor Net Calculation", () => {
  it("should calculate 3% product commission and 2% delivery commission accurately", () => {
    const subtotal = 100.0;
    const deliveryFee = 2.5;

    const comm = calculateCommissions(subtotal, deliveryFee, "Anzaloti-Delivery");

    expect(comm.productCommission).toBe(3.0); // 3% of $100 = $3.00
    expect(comm.deliveryCommission).toBe(0.05); // 2% of $2.50 = $0.05
    expect(comm.totalCommission).toBe(3.05);
    expect(comm.vendorNet).toBe(97.0); // $100 - $3.00
  });

  describe("Phase 9: Payout eligibility", () => {
    const deliveredAt = new Date("2026-10-20T12:00:00.000Z");
    const after48Hours = new Date(deliveredAt.getTime() + 48 * 60 * 60 * 1000);

    it("holds payouts until the full 48-hour dispute window has elapsed", () => {
      expect(isEligibleForPayoutRelease(null, after48Hours)).toBe(false);
      expect(isEligibleForPayoutRelease(deliveredAt, new Date(after48Hours.getTime() - 1))).toBe(false);
      expect(isEligibleForPayoutRelease(deliveredAt, after48Hours)).toBe(true);
    });

    it("requires at least $50 of finite released payout balance", () => {
      expect(isEligibleForPayoutRequest(49.99)).toBe(false);
      expect(isEligibleForPayoutRequest(50)).toBe(true);
      expect(isEligibleForPayoutRequest(Number.NaN)).toBe(false);
      expect(isEligibleForPayoutRequest(Number.POSITIVE_INFINITY)).toBe(false);
    });
  });

  describe("Phase 14: Refund action idempotency", () => {
    it("allows only the next valid transition, preventing replayed actions", () => {
      expect(getRefundActionTransition("Pending", "approve")).toEqual({
        expectedStatus: "Pending",
        nextStatus: "Approved",
      });
      expect(getRefundActionTransition("Approved", "complete")).toEqual({
        expectedStatus: "Approved",
        nextStatus: "Completed",
      });
      expect(getRefundActionTransition("Pending", "complete")).toBeNull();
      expect(getRefundActionTransition("Completed", "complete")).toBeNull();
      expect(getRefundActionTransition("Rejected", "approve")).toBeNull();
    });
  });

  it("should charge 0% delivery commission on Pickup orders", () => {
    const subtotal = 50.0;
    const deliveryFee = 0.0;

    const comm = calculateCommissions(subtotal, deliveryFee, "Pickup");

    expect(comm.productCommission).toBe(1.5); // 3% of $50 = $1.50
    expect(comm.deliveryCommission).toBe(0.0);
    expect(comm.totalCommission).toBe(1.5);
    expect(comm.vendorNet).toBe(48.5);
  });
});

describe("Phase 7: Order Lifecycle & State Machine", () => {
  it("should allow valid forward order state transitions", () => {
    expect(isValidOrderTransition("PendingPayment", "Paid")).toBe(true);
    expect(isValidOrderTransition("Paid", "Processing")).toBe(true);
    expect(isValidOrderTransition("Processing", "ReadyForPickup")).toBe(true);
    expect(isValidOrderTransition("Processing", "ReadyForDelivery")).toBe(true);
    expect(isValidOrderTransition("ReadyForDelivery", "InTransit")).toBe(true);
    expect(isValidOrderTransition("InTransit", "Delivered")).toBe(true);
    expect(isValidOrderTransition("Delivered", "Completed")).toBe(true);
  });

  it("should block invalid order state transitions", () => {
    // Cannot skip payment to delivered
    expect(isValidOrderTransition("PendingPayment", "Delivered")).toBe(false);
    // Cannot revert from completed
    expect(isValidOrderTransition("Completed", "PendingPayment")).toBe(false);
    // Cannot transition from cancelled
    expect(isValidOrderTransition("Cancelled", "Paid")).toBe(false);
  });

  it("should correctly identify expired orders past 15-minute window", () => {
    const now = new Date();
    const freshOrderDate = new Date(now.getTime() - 5 * 60 * 1000); // 5 mins ago
    expect(isOrderExpired(freshOrderDate)).toBe(false);

    const expiredOrderDate = new Date(now.getTime() - 16 * 60 * 1000); // 16 mins ago
    expect(isOrderExpired(expiredOrderDate)).toBe(true);
  });

  it("should check 48-hour auto-completion eligibility", () => {
    const now = new Date();
    const recentDelivery = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 24 hours ago
    expect(isEligibleForAutoCompletion(recentDelivery, false)).toBe(false);

    const oldDelivery = new Date(now.getTime() - 49 * 60 * 60 * 1000); // 49 hours ago
    expect(isEligibleForAutoCompletion(oldDelivery, false)).toBe(true);

    // Even if >48 hours, active dispute blocks auto-completion
    expect(isEligibleForAutoCompletion(oldDelivery, true)).toBe(false);
  });
});

describe("Phase 8: Reference & Identifier Generation", () => {
  it("should generate format-compliant order number ANZ-ORD-...", () => {
    const orderNo = generateOrderNumber();
    expect(orderNo).toMatch(/^ANZ-ORD-[A-Z0-9]+-[A-Z0-9]+$/);
  });

  it("should generate payment reference PAY-...", () => {
    const payRef = generatePaymentReference();
    expect(payRef).toMatch(/^PAY-[A-Z0-9]{4,8}$/);
  });

  it("should generate 4-digit delivery handover OTP", () => {
    const otp = generateDeliveryOtp();
    expect(otp).toMatch(/^\d{4}$/);
  });
});
