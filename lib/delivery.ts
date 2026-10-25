import { z } from "zod";
import { roundCurrency } from "./marketplace";

/**
 * ──────────────────────────────────────────────────────────────────
 * Phase 10: Anzaloti-Delivery (Fleet & Dispatch) Logic
 * Follows Analysis.md §3.4 and plan.md §10
 * ──────────────────────────────────────────────────────────────────
 */

export const DELIVERY_FEES = {
  BASE_FEE: 1.5, // Base fee paid to courier
  PER_KM_FEE: 0.5, // Per km fee beyond base distance
  BASE_DISTANCE_KM: 3.0,
  MULTI_BRANCH_BONUS: 0.75, // Extra bonus per additional branch pickup
  MIN_COURIER_CASHOUT: 10.0, // Minimum $10 on-demand wallet cashout
} as const;

export type CourierStatus = "Offline" | "Online" | "OnRoute";
export type CourierTier = "Active" | "VerifiedPro" | "EliteCaptain";
export type VehicleClass = "Motorcycle" | "Bicycle" | "Van" | "Car";

/**
 * Evaluate courier tier progression per Analysis.md §3.4.3:
 * - Active: initial tier
 * - VerifiedPro: >= 100 deliveries, rating >= 4.8
 * - EliteCaptain: >= 500 deliveries, rating >= 4.9, incident rate < 0.005
 */
export function evaluateCourierTier(
  totalDeliveries: number,
  rating: number,
  incidentCount: number = 0
): CourierTier {
  const incidentRate = totalDeliveries > 0 ? incidentCount / totalDeliveries : 0;

  if (totalDeliveries >= 500 && rating >= 4.9 && incidentRate < 0.005) {
    return "EliteCaptain";
  }
  if (totalDeliveries >= 100 && rating >= 4.8) {
    return "VerifiedPro";
  }
  return "Active";
}

/**
 * Calculate courier earnings per delivery route:
 * Earning = Base fee + Distance fee + Multi-branch bonus + Surge fee
 */
export function calculateCourierEarning(
  distanceKm: number,
  extraBranchCount: number = 0,
  surgeFee: number = 0.0
): {
  baseFee: number;
  distanceFee: number;
  multiBranchBonus: number;
  surgeFee: number;
  total: number;
} {
  const baseFee = DELIVERY_FEES.BASE_FEE;
  const extraKm = Math.max(0, distanceKm - DELIVERY_FEES.BASE_DISTANCE_KM);
  const distanceFee = roundCurrency(extraKm * DELIVERY_FEES.PER_KM_FEE);
  const multiBranchBonus = roundCurrency(extraBranchCount * DELIVERY_FEES.MULTI_BRANCH_BONUS);
  const safeSurge = Math.max(0, surgeFee);

  const total = roundCurrency(baseFee + distanceFee + multiBranchBonus + safeSurge);

  return {
    baseFee,
    distanceFee,
    multiBranchBonus,
    surgeFee: safeSurge,
    total,
  };
}

/**
 * Verify Doorstep Handover OTP per Analysis.md §3.4.7
 */
export function verifyDoorstepOtp(
  expectedOtp: string,
  providedOtp: string
): boolean {
  if (!expectedOtp || !providedOtp) return false;
  return expectedOtp.trim() === providedOtp.trim();
}

// Validation Schemas
export const CourierRegisterSchema = z.object({
  vehicleClass: z.enum(["Motorcycle", "Bicycle", "Van", "Car"]),
  licenseNumber: z.string().min(4, "Driver license number required"),
  vehiclePlate: z.string().trim().min(3, "Vehicle plate number required").max(20),
  mobileMoneyProvider: z.enum(["EVC_PLUS", "ZAAD", "SAHAL"]),
  mobileMoneyPhone: z.string().trim().min(6).max(30),
  documents: z.array(
    z.object({
      type: z.enum(["NationalId", "Passport", "DriverLicense", "VehicleLogbook", "Roadworthiness"]),
      fileUrl: z.string().min(1),
      fileName: z.string().min(1).max(255),
      mimeType: z.enum(["application/pdf", "image/jpeg", "image/png", "image/webp"]),
    }).strict()
  ).length(4).superRefine((documents, context) => {
    const types = new Set(documents.map(({ type }) => type));
    const hasIdentityDocument = types.has("NationalId") || types.has("Passport");
    if (
      !hasIdentityDocument ||
      !types.has("DriverLicense") ||
      !types.has("VehicleLogbook") ||
      !types.has("Roadworthiness") ||
      types.size !== 4
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Upload one identity document, driver's license, vehicle logbook, and roadworthiness certificate.",
      });
    }
  }),
});

export const DoorstepHandoverSchema = z.object({
  routeId: z.string().regex(/^[a-f\d]{24}$/i, "Valid route ID required"),
  orderId: z.string().regex(/^[a-f\d]{24}$/i, "Valid order ID required"),
  deliveryOtp: z.string().length(4, "4-digit OTP required"),
  gpsLat: z.number().min(-90).max(90).optional(),
  gpsLng: z.number().min(-180).max(180).optional(),
  photoUrl: z.string().max(2048).optional(),
  recipientName: z.string().trim().max(150).optional(),
}).strict();
