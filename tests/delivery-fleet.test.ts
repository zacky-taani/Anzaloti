import { describe, it, expect } from "vitest";
import {
  evaluateCourierTier,
  calculateCourierEarning,
  verifyDoorstepOtp,
  DELIVERY_FEES,
  CourierRegisterSchema,
  DoorstepHandoverSchema,
} from "../lib/delivery";

describe("Phase 10: Courier Tier Progression", () => {
  it("should assign Active tier to new couriers", () => {
    expect(evaluateCourierTier(10, 4.5)).toBe("Active");
  });

  it("should upgrade to VerifiedPro when >= 100 deliveries and rating >= 4.8", () => {
    expect(evaluateCourierTier(100, 4.8)).toBe("VerifiedPro");
    expect(evaluateCourierTier(250, 4.9)).toBe("VerifiedPro");
  });

  it("should not upgrade to VerifiedPro if rating < 4.8 despite 100+ deliveries", () => {
    expect(evaluateCourierTier(120, 4.7)).toBe("Active");
  });

  it("should upgrade to EliteCaptain when >= 500 deliveries, rating >= 4.9, and incident rate < 0.5%", () => {
    expect(evaluateCourierTier(500, 4.95, 1)).toBe("EliteCaptain");
  });

  it("should block EliteCaptain if incident rate is >= 0.5%", () => {
    // 5 incidents in 500 deliveries = 1.0%
    expect(evaluateCourierTier(500, 4.95, 5)).toBe("VerifiedPro");
  });
});

describe("Phase 10: Courier Earnings Calculation", () => {
  it("should calculate base fee within standard distance threshold", () => {
    const earning = calculateCourierEarning(2.5, 0, 0);
    expect(earning.baseFee).toBe(DELIVERY_FEES.BASE_FEE);
    expect(earning.distanceFee).toBe(0.0);
    expect(earning.multiBranchBonus).toBe(0.0);
    expect(earning.total).toBe(1.5);
  });

  it("should add distance fee for delivery beyond 3 km threshold", () => {
    // 5 km: extra 2 km * $0.50 = $1.00 distance fee
    const earning = calculateCourierEarning(5.0, 0, 0);
    expect(earning.distanceFee).toBe(1.0);
    expect(earning.total).toBe(2.5); // $1.50 + $1.00
  });

  it("should add multi-branch bonus and surge fee", () => {
    // 5 km + 2 extra branch pickups ($0.75 * 2 = $1.50) + $0.50 surge
    const earning = calculateCourierEarning(5.0, 2, 0.5);
    expect(earning.multiBranchBonus).toBe(1.5);
    expect(earning.surgeFee).toBe(0.5);
    expect(earning.total).toBe(4.5); // 1.50 base + 1.00 distance + 1.50 multi-branch + 0.50 surge
  });
});

describe("Phase 10: Doorstep Handover OTP Verification", () => {
  it("should successfully verify correct 4-digit handover OTP", () => {
    expect(verifyDoorstepOtp("7842", "7842")).toBe(true);
    expect(verifyDoorstepOtp("1234", " 1234 ")).toBe(true);
  });

  it("should reject incorrect OTP", () => {
    expect(verifyDoorstepOtp("7842", "9999")).toBe(false);
    expect(verifyDoorstepOtp("7842", "")).toBe(false);
  });
});

describe("Courier application validation", () => {
  const validApplication = {
    vehicleClass: "Motorcycle",
    licenseNumber: "LIC-1234",
    vehiclePlate: "MOG-123",
    mobileMoneyProvider: "EVC_PLUS",
    mobileMoneyPhone: "+252615000000",
    documents: [
      { type: "NationalId", fileUrl: "/api/uploads/kyc/user/file.pdf", fileName: "id.pdf", mimeType: "application/pdf" },
      { type: "DriverLicense", fileUrl: "/api/uploads/kyc/user/license.pdf", fileName: "license.pdf", mimeType: "application/pdf" },
      { type: "VehicleLogbook", fileUrl: "/api/uploads/kyc/user/logbook.pdf", fileName: "logbook.pdf", mimeType: "application/pdf" },
      { type: "Roadworthiness", fileUrl: "/api/uploads/kyc/user/inspection.pdf", fileName: "inspection.pdf", mimeType: "application/pdf" },
    ],
  };

  it("requires identity, license, logbook, and inspection documents", () => {
    expect(CourierRegisterSchema.safeParse(validApplication).success).toBe(true);
    expect(CourierRegisterSchema.safeParse({
      ...validApplication,
      documents: validApplication.documents.slice(1),
    }).success).toBe(false);
  });

  it("rejects duplicate document categories", () => {
    const duplicateDocuments = [...validApplication.documents];
    duplicateDocuments[3] = { ...duplicateDocuments[2], type: "VehicleLogbook" };
    expect(CourierRegisterSchema.safeParse({ ...validApplication, documents: duplicateDocuments }).success).toBe(false);
  });
});

describe("Courier handover request validation", () => {
  it("accepts valid route-bound handover input", () => {
    expect(DoorstepHandoverSchema.safeParse({
      routeId: "0123456789abcdef01234567",
      orderId: "abcdef0123456789abcdef01",
      deliveryOtp: "1234",
      gpsLat: 2.04,
      gpsLng: 45.34,
    }).success).toBe(true);
  });

  it("rejects malformed identifiers, coordinates, and unexpected fields", () => {
    expect(DoorstepHandoverSchema.safeParse({
      routeId: "route_demo",
      orderId: "order_demo",
      deliveryOtp: "1234",
    }).success).toBe(false);
    expect(DoorstepHandoverSchema.safeParse({
      routeId: "0123456789abcdef01234567",
      orderId: "abcdef0123456789abcdef01",
      deliveryOtp: "1234",
      gpsLat: 100,
    }).success).toBe(false);
    expect(DoorstepHandoverSchema.safeParse({
      routeId: "0123456789abcdef01234567",
      orderId: "abcdef0123456789abcdef01",
      deliveryOtp: "1234",
      courierId: "attacker-controlled",
    }).success).toBe(false);
  });
});
