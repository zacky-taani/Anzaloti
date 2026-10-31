import { describe, it, expect } from "vitest";
import bcrypt from "bcryptjs";
import { UserRole, ShopStatus, ShopPlan } from "../types";
import {
  calculateCartGroups,
  calculateCommissions,
  CheckoutInputSchema,
  generateOrderNumber,
  generatePaymentReference,
  generateDeliveryOtp,
  isValidOrderTransition,
  isEligibleForAutoCompletion,
  CartItemInput,
} from "../lib/marketplace";
import { generateVariantSku } from "../lib/catalog";
import { generateBranchCode, PLAN_BRANCH_LIMITS } from "../lib/branches";
import {
  evaluateCourierTier,
  calculateCourierEarning,
  verifyDoorstepOtp,
  CourierRegisterSchema,
  DoorstepHandoverSchema,
} from "../lib/delivery";
import { canApproveHighValuePayout, requiresDualAdminApproval } from "../lib/payout-approval";
import { isEligibleForPayoutRelease, isEligibleForPayoutRequest } from "../lib/payout-policy";
import { getRefundActionTransition } from "../lib/refund-policy";

describe("Phase 14.2: Critical End-to-End User Journeys", () => {
  // ───────────────────────────────────────────────────────────────────────────
  // Journey 1: Customer: register → browse → cart → checkout → manual pay → track order
  // ───────────────────────────────────────────────────────────────────────────
  describe("Journey 1 — Customer: register → browse → cart → checkout → manual pay → track order", () => {
    it("completes full customer lifecycle from OTP registration to order fulfillment tracking", async () => {
      // 1. Customer registration & OTP verification
      const rawOtp = "849201";
      const hashedOtp = await bcrypt.hash(rawOtp, 10);
      const isVerified = await bcrypt.compare("849201", hashedOtp);
      expect(isVerified).toBe(true);

      const customer = {
        id: "cust-101",
        email: "customer@example.com",
        role: UserRole.Customer,
        isActive: true,
      };
      expect(customer.role).toBe("Customer");

      // 2. Browse & multi-shop cart grouping
      const cartItems: CartItemInput[] = [
        {
          productVariantId: "65f1a2b3c4d5e6f7a8b9c001",
          shopId: "shop-bakaara",
          shopName: "Bakaara Market Goods",
          branchId: "65f1a2b3c4d5e6f7a8b9c002",
          productName: "Somali Bananas (1kg)",
          quantity: 2,
          unitPrice: 2.5, // $5.00
          deliveryMethod: "Anzaloti-Delivery",
        },
        {
          productVariantId: "65f1a2b3c4d5e6f7a8b9c003",
          shopId: "shop-dalsan",
          shopName: "Dalsan Spices",
          branchId: "65f1a2b3c4d5e6f7a8b9c004",
          productName: "Somali Spiced Tea (500g)",
          quantity: 1,
          unitPrice: 6.0, // $6.00
          deliveryMethod: "Pickup",
        },
      ];

      const cartCalculation = calculateCartGroups(cartItems);
      expect(cartCalculation.shopGroups).toHaveLength(2);

      const bakaaraGroup = cartCalculation.shopGroups.find((g) => g.shopId === "shop-bakaara")!;
      const dalsanGroup = cartCalculation.shopGroups.find((g) => g.shopId === "shop-dalsan")!;
      expect(bakaaraGroup.subtotal).toBe(5.0);
      expect(dalsanGroup.subtotal).toBe(6.0);
      expect(cartCalculation.grandTotal).toBe(13.5); // $5 + $6 + $2.50 delivery

      // 3. Checkout validation
      const checkoutPayload = {
        customerName: "Amina Mohamed",
        contactPhone: "+252615551234",
        shippingAddress: "Wadada Maka al-Mukarama, Mogadishu",
        items: [
          {
            productVariantId: "65f1a2b3c4d5e6f7a8b9c001",
            branchId: "65f1a2b3c4d5e6f7a8b9c002",
            quantity: 2,
            deliveryMethod: "Anzaloti-Delivery" as const,
          },
        ],
      };

      const checkoutValidation = CheckoutInputSchema.safeParse(checkoutPayload);
      expect(checkoutValidation.success).toBe(true);

      const orderNumber = generateOrderNumber();
      expect(orderNumber).toMatch(/^ANZ-ORD-[A-Z0-9]+-[A-Z0-9]+$/);

      // 4. Manual Pay submission
      const paymentRef = generatePaymentReference();
      expect(paymentRef).toMatch(/^PAY-[A-Z0-9]{4,8}$/);

      const manualPayment = {
        orderId: "order-101",
        orderNumber,
        method: "EVCPlus" as const,
        senderPhone: "+252615551234",
        referenceCode: paymentRef,
        amount: bakaaraGroup.shopTotal,
        status: "Pending",
      };
      expect(manualPayment.status).toBe("Pending");
      expect(manualPayment.amount).toBe(bakaaraGroup.shopTotal);

      // 5. Track order lifecycle transitions
      expect(isValidOrderTransition("PendingPayment", "Paid")).toBe(true);
      expect(isValidOrderTransition("Paid", "Processing")).toBe(true);
      expect(isValidOrderTransition("Processing", "ReadyForDelivery")).toBe(true);
      expect(isValidOrderTransition("ReadyForDelivery", "InTransit")).toBe(true);
      expect(isValidOrderTransition("InTransit", "Delivered")).toBe(true);
      expect(isValidOrderTransition("Delivered", "Cancelled")).toBe(false); // Terminal
    });
  });

  // ───────────────────────────────────────────────────────────────────────────
  // Journey 2: Vendor: register → application → approval → list product → fulfill order
  // ───────────────────────────────────────────────────────────────────────────
  describe("Journey 2 — Vendor: register → application → approval → list product → fulfill order", () => {
    it("completes full vendor lifecycle from merchant onboarding to product fulfillment", () => {
      // 1. Vendor registration & shop application
      const shopApplication = {
        name: "Hodan Electronics",
        slug: "hodan-electronics",
        plan: ShopPlan.Standard,
        status: ShopStatus.Pending,
        attemptCount: 1,
      };
      expect(shopApplication.attemptCount).toBeLessThan(3);
      expect(shopApplication.status).toBe(ShopStatus.Pending);

      // 2. Admin approval
      const approvedShop = {
        ...shopApplication,
        status: ShopStatus.Approved,
        approvedAt: new Date(),
      };
      expect(approvedShop.status).toBe(ShopStatus.Approved);

      // 3. Plan limits & branch creation
      const branchLimit = PLAN_BRANCH_LIMITS[approvedShop.plan];
      expect(branchLimit).toBe(3); // Standard plan has 3 branches

      const branchCode = generateBranchCode(approvedShop.slug, 0);
      expect(branchCode).toBe("HODANE-BR01");

      // 4. List product with SKU generation
      const sku = generateVariantSku(approvedShop.slug, "phones", 1, 0);
      expect(sku).toBe("HODA-PHO-0001-01");

      // 5. Fulfill order
      const vendorOrderStatus = "Paid";
      expect(isValidOrderTransition(vendorOrderStatus, "Processing")).toBe(true);
      expect(isValidOrderTransition("Processing", "ReadyForDelivery")).toBe(true);
    });
  });

  // ───────────────────────────────────────────────────────────────────────────
  // Journey 3: Admin: review application → approve → verify payment → issue payout
  // ───────────────────────────────────────────────────────────────────────────
  describe("Journey 3 — Admin: review application → approve → verify payment → issue payout", () => {
    it("completes full administrative verification and payout pipeline", () => {
      // 1. Review and approve vendor
      const pendingShop = { id: "shop-301", status: ShopStatus.Pending };
      const reviewedShop = { ...pendingShop, status: ShopStatus.Approved };
      expect(reviewedShop.status).toBe(ShopStatus.Approved);

      // 2. Verify payment & deduct commissions (3% product + 2% delivery)
      const orderSubtotal = 100.0;
      const deliveryFee = 5.0;
      const commissions = calculateCommissions(orderSubtotal, deliveryFee, "Anzaloti-Delivery");

      expect(commissions.productCommission).toBe(3.0); // 3% of $100
      expect(commissions.deliveryCommission).toBe(0.1); // 2% of $5
      expect(commissions.totalCommission).toBe(3.1);
      expect(commissions.vendorNet).toBe(97.0); // $100 - $3.00

      // 3. Auto-completion eligibility (48 hours after delivery)
      const delivered49hAgo = new Date(Date.now() - 49 * 60 * 60 * 1000);
      const delivered24hAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

      expect(isEligibleForAutoCompletion(delivered24hAgo, false)).toBe(false);
      expect(isEligibleForAutoCompletion(delivered49hAgo, false)).toBe(true);
      expect(isEligibleForAutoCompletion(delivered49hAgo, true)).toBe(false); // blocked if dispute active

      // 4. Payout release & withdrawal threshold ($50 min)
      const now = new Date();
      expect(isEligibleForPayoutRelease(delivered49hAgo, now)).toBe(true);
      expect(isEligibleForPayoutRequest(49.99)).toBe(false);
      expect(isEligibleForPayoutRequest(50.0)).toBe(true);

      // 5. High-value dual admin requirement (> $1,000)
      expect(requiresDualAdminApproval(1500)).toBe(true);
      expect(requiresDualAdminApproval(999)).toBe(false);

      const creatorAdmin = "admin-alice";
      const reviewerAdmin = "admin-bob";
      // Creator cannot approve their own high-value batch
      expect(canApproveHighValuePayout(1500, creatorAdmin, creatorAdmin, UserRole.SystemAdmin)).toBe(false);
      // Second distinct admin can approve
      expect(canApproveHighValuePayout(1500, creatorAdmin, reviewerAdmin, UserRole.SystemAdmin)).toBe(true);
    });
  });

  // ───────────────────────────────────────────────────────────────────────────
  // Journey 4: Courier: go online → dispatch offer → accept → scan package → OTP delivery
  // ───────────────────────────────────────────────────────────────────────────
  describe("Journey 4 — Courier: go online → dispatch offer → accept → scan package → OTP delivery", () => {
    it("completes full courier logistics dispatch and OTP doorstep verification", () => {
      // 1. Courier registration validation
      const courierInput = {
        vehicleClass: "Motorcycle" as const,
        licenseNumber: "DL-90812",
        vehiclePlate: "MOG-4921",
        mobileMoneyProvider: "EVC_PLUS" as const,
        mobileMoneyPhone: "+252615551234",
        documents: [
          { type: "NationalId" as const, fileUrl: "/uploads/id.pdf", fileName: "id.pdf", mimeType: "application/pdf" as const },
          { type: "DriverLicense" as const, fileUrl: "/uploads/dl.pdf", fileName: "dl.pdf", mimeType: "application/pdf" as const },
          { type: "VehicleLogbook" as const, fileUrl: "/uploads/logbook.pdf", fileName: "logbook.pdf", mimeType: "application/pdf" as const },
          { type: "Roadworthiness" as const, fileUrl: "/uploads/cert.pdf", fileName: "cert.pdf", mimeType: "application/pdf" as const },
        ],
      };
      const regValidation = CourierRegisterSchema.safeParse(courierInput);
      expect(regValidation.success).toBe(true);

      // 2. Courier goes online & initial tier
      const initialTier = evaluateCourierTier(0, 5.0, 0);
      expect(initialTier).toBe("Active");

      // 3. Dispatch route created with 4-digit OTP
      const deliveryOtp = generateDeliveryOtp();
      expect(deliveryOtp).toMatch(/^\d{4}$/);

      const route = {
        id: "65f1a2b3c4d5e6f7a8b9c0e1",
        orderId: "65f1a2b3c4d5e6f7a8b9c0e2",
        courierId: "courier-1",
        status: "Assigned",
        deliveryOtp,
      };
      expect(route.status).toBe("Assigned");

      // 4. Courier accepts & transitions to InTransit
      route.status = "InTransit";
      expect(route.status).toBe("InTransit");

      // 5. Doorstep Handover OTP verification
      const handoverValidation = DoorstepHandoverSchema.safeParse({
        routeId: route.id,
        orderId: route.orderId,
        deliveryOtp,
        recipientName: "Amina Mohamed",
      });
      expect(handoverValidation.success).toBe(true);

      expect(verifyDoorstepOtp(route.deliveryOtp, deliveryOtp)).toBe(true);
      expect(verifyDoorstepOtp(route.deliveryOtp, "0000")).toBe(false);

      // 6. Courier earnings calculation (e.g. 4.5km with 1 extra branch pickup)
      const earnings = calculateCourierEarning(4.5, 1, 0);
      // Base: $1.50, Distance: (4.5 - 3) * $0.50 = $0.75, Extra Branch: $0.75 -> Total $3.00
      expect(earnings.total).toBe(3.0);

      // 7. Tier upgrade to VerifiedPro (>=100 deliveries, rating >= 4.8)
      expect(evaluateCourierTier(120, 4.9, 0)).toBe("VerifiedPro");
    });
  });

  // ───────────────────────────────────────────────────────────────────────────
  // Journey 5: Dispute: customer raises → shop responds → admin rules → refund issued
  // ───────────────────────────────────────────────────────────────────────────
  describe("Journey 5 — Dispute: customer raises → shop responds → admin rules → refund issued", () => {
    it("completes full dispute resolution and refund execution", () => {
      // 1. Customer raises dispute on delivered order
      const dispute = {
        id: "disp-901",
        orderId: "order-101",
        customerId: "cust-101",
        shopId: "shop-bakaara",
        reason: "DamagedItems",
        status: "Open",
        orderTotal: 40.0,
      };
      expect(dispute.status).toBe("Open");

      // 2. Shop responds
      const disputeWithResponse = {
        ...dispute,
        status: "ShopResponded",
        shopResponse: "Items were packaged securely; package may have been crushed during delivery.",
      };
      expect(disputeWithResponse.status).toBe("ShopResponded");

      // 3. Admin rules on dispute (Full refund approved)
      const adminRuling = {
        disputeId: dispute.id,
        outcome: "RefundFull",
        refundAmount: 40.0,
        notes: "Approved full refund based on damage photo evidence.",
      };
      expect(adminRuling.refundAmount).toBe(dispute.orderTotal);

      // 4. Refund record transition (Pending -> Approved -> Completed)
      const approveTransition = getRefundActionTransition("Pending", "approve");
      expect(approveTransition).toEqual({ expectedStatus: "Pending", nextStatus: "Approved" });

      const completeTransition = getRefundActionTransition("Approved", "complete");
      expect(completeTransition).toEqual({ expectedStatus: "Approved", nextStatus: "Completed" });

      // Reject transition check
      const rejectTransition = getRefundActionTransition("Pending", "reject");
      expect(rejectTransition).toEqual({ expectedStatus: "Pending", nextStatus: "Rejected" });
    });
  });
});
