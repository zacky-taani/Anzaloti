import { z } from "zod";

/**
 * ──────────────────────────────────────────────────────────────────
 * Phase 6-9: Core Marketplace, Order, Payment & Finance Logic
 * Follows Analysis.md, brand.md, tech-stack.md, and plan.md
 * ──────────────────────────────────────────────────────────────────
 */

// 1. Commission Constants per Analysis.md §10.2 & plan.md §8.4
export const COMMISSION_RATES = {
  PRODUCT_RATE: 0.03, // 3% of product subtotal
  DELIVERY_RATE: 0.02, // 2% of delivery fee
} as const;

export const DEFAULT_DELIVERY_FEE = 2.5; // $2.50 standard delivery per shop in Mogadishu
export const ORDER_EXPIRY_MINUTES = 15; // 15-minute checkout reservation timeout
export const DISPUTE_WINDOW_HOURS = 48; // 48-hour post-delivery dispute window
export const MIN_PAYOUT_AMOUNT = 50.0; // $50 minimum payout threshold
export const MIN_COURIER_CASHOUT = 10.0; // $10 minimum courier withdrawal

// 2. Trust Badges per brand.md §7 & plan.md §6.3
export interface TrustBadges {
  isVerifiedMerchant: boolean; // KYC approved
  isOfficialStore: boolean; // Flagship / brand certified
  isAnzalotiExpress: boolean; // Same-day dispatch capable
  isTopRatedSeller: boolean; // Rating >= 4.8, >100 orders, <1% disputes
}

export function evaluateTrustBadges(shop: {
  status: string;
  isOfficial?: boolean;
  hasExpressDelivery?: boolean;
  rating?: number;
  totalOrders?: number;
  disputeCount?: number;
}): TrustBadges {
  const isVerifiedMerchant = shop.status === "Approved";
  const isOfficialStore = Boolean(shop.isOfficial);
  const isAnzalotiExpress = Boolean(shop.hasExpressDelivery);

  const orders = shop.totalOrders || 0;
  const rating = shop.rating || 0;
  const disputes = shop.disputeCount || 0;
  const disputeRate = orders > 0 ? disputes / orders : 0;

  const isTopRatedSeller = rating >= 4.8 && orders >= 100 && disputeRate < 0.01;

  return {
    isVerifiedMerchant,
    isOfficialStore,
    isAnzalotiExpress,
    isTopRatedSeller,
  };
}

// 3. Multi-Shop Cart Grouping & Calculations per Analysis.md §9.2
export interface CartItemInput {
  id?: string;
  productVariantId: string;
  shopId: string;
  shopName: string;
  branchId: string;
  branchName?: string;
  productName: string;
  productImage?: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  deliveryMethod?: "Anzaloti-Delivery" | "Pickup";
}

export interface ShopCartGroup {
  shopId: string;
  shopName: string;
  branchId: string;
  branchName?: string;
  deliveryMethod: "Anzaloti-Delivery" | "Pickup";
  items: CartItemInput[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  shopTotal: number;
}

export interface CartCalculationResult {
  shopGroups: ShopCartGroup[];
  totalItemCount: number;
  totalSubtotal: number;
  totalDeliveryFee: number;
  grandTotal: number;
}

export function calculateCartGroups(
  items: CartItemInput[],
  defaultMethod: "Anzaloti-Delivery" | "Pickup" = "Anzaloti-Delivery"
): CartCalculationResult {
  const groupsMap = new Map<string, ShopCartGroup>();

  for (const item of items) {
    const method = item.deliveryMethod || defaultMethod;
    const key = `${item.shopId}_${method}`;

    if (!groupsMap.has(key)) {
      groupsMap.set(key, {
        shopId: item.shopId,
        shopName: item.shopName,
        branchId: item.branchId,
        branchName: item.branchName,
        deliveryMethod: method,
        items: [],
        itemCount: 0,
        subtotal: 0,
        deliveryFee: method === "Anzaloti-Delivery" ? DEFAULT_DELIVERY_FEE : 0,
        shopTotal: 0,
      });
    }

    const group = groupsMap.get(key)!;
    group.items.push(item);
    group.itemCount += item.quantity;
    const itemSubtotal = roundCurrency(item.unitPrice * item.quantity);
    group.subtotal = roundCurrency(group.subtotal + itemSubtotal);
  }

  let totalItemCount = 0;
  let totalSubtotal = 0;
  let totalDeliveryFee = 0;

  const shopGroups: ShopCartGroup[] = [];
  groupsMap.forEach((group) => {
    group.shopTotal = roundCurrency(group.subtotal + group.deliveryFee);
    totalItemCount += group.itemCount;
    totalSubtotal = roundCurrency(totalSubtotal + group.subtotal);
    totalDeliveryFee = roundCurrency(totalDeliveryFee + group.deliveryFee);
    shopGroups.push(group);
  });

  const grandTotal = roundCurrency(totalSubtotal + totalDeliveryFee);

  return {
    shopGroups,
    totalItemCount,
    totalSubtotal,
    totalDeliveryFee,
    grandTotal,
  };
}

// 4. Financial & Commission Calculations per Analysis.md §10.2
export interface CommissionBreakdown {
  subtotal: number;
  deliveryFee: number;
  productCommission: number;
  deliveryCommission: number;
  totalCommission: number;
  vendorNet: number;
}

export function calculateCommissions(
  subtotal: number,
  deliveryFee: number,
  deliveryMethod: "Anzaloti-Delivery" | "Pickup"
): CommissionBreakdown {
  const safeSubtotal = Math.max(0, subtotal);
  const safeDelivery = deliveryMethod === "Pickup" ? 0 : Math.max(0, deliveryFee);

  const productCommission = roundCurrency(safeSubtotal * COMMISSION_RATES.PRODUCT_RATE);
  const deliveryCommission =
    deliveryMethod === "Pickup"
      ? 0
      : roundCurrency(safeDelivery * COMMISSION_RATES.DELIVERY_RATE);

  const totalCommission = roundCurrency(productCommission + deliveryCommission);

  // Vendor gets Subtotal - ProductCommission + (if delivery fee collected, Vendor gets DeliveryFee - DeliveryCommission)
  // For Anzaloti platform fleet, delivery fee is collected by platform; vendor gets subtotal - commission.
  // In our model: vendorNet = Subtotal - ProductCommission.
  const vendorNet = roundCurrency(safeSubtotal - productCommission);

  return {
    subtotal: safeSubtotal,
    deliveryFee: safeDelivery,
    productCommission,
    deliveryCommission,
    totalCommission,
    vendorNet,
  };
}

// Helper: 2 decimal places rounding
export function roundCurrency(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

// 5. Order State Machine per Analysis.md §9.3 & plan.md §7.2
export type OrderStatus =
  | "PendingPayment"
  | "Paid"
  | "Processing"
  | "ReadyForPickup"
  | "ReadyForDelivery"
  | "InTransit"
  | "Delivered"
  | "Completed"
  | "Cancelled"
  | "Expired";

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PendingPayment: ["Paid", "Cancelled", "Expired"],
  Paid: ["Processing", "Cancelled"],
  Processing: ["ReadyForPickup", "ReadyForDelivery", "Cancelled"],
  ReadyForPickup: ["Completed", "Cancelled"],
  ReadyForDelivery: ["InTransit", "Cancelled"],
  InTransit: ["Delivered", "Cancelled"],
  Delivered: ["Completed"],
  Completed: [], // Terminal
  Cancelled: [], // Terminal
  Expired: [], // Terminal
};

export function isValidOrderTransition(current: OrderStatus, next: OrderStatus): boolean {
  if (current === next) return true;
  const allowed = VALID_TRANSITIONS[current] || [];
  return allowed.includes(next);
}

export function isOrderExpired(createdAt: Date, expiresAt?: Date | null): boolean {
  const cutoff = expiresAt || new Date(createdAt.getTime() + ORDER_EXPIRY_MINUTES * 60 * 1000);
  return Date.now() > cutoff.getTime();
}

export function isEligibleForAutoCompletion(
  deliveredAt: Date | null | undefined,
  hasActiveDispute: boolean = false
): boolean {
  if (!deliveredAt || hasActiveDispute) return false;
  const disputeCutoff = new Date(
    deliveredAt.getTime() + DISPUTE_WINDOW_HOURS * 60 * 60 * 1000
  );
  return Date.now() >= disputeCutoff.getTime();
}

// 6. Manual Pay Methods & Reference Codes per tech-stack.md §5
export type ManualPaymentMethod = "EVCPlus" | "ZAAD" | "SAHAL";

export interface PaymentProviderConfig {
  id: ManualPaymentMethod;
  name: string;
  nameSo: string;
  merchantNumber: string;
  dialCode: string;
  instructionsEn: string;
  instructionsSo: string;
  color: string;
}

export const PAYMENT_PROVIDERS: Record<ManualPaymentMethod, PaymentProviderConfig> = {
  EVCPlus: {
    id: "EVCPlus",
    name: "EVC Plus (Hormuud)",
    nameSo: "EVC Plus (Hormuud)",
    merchantNumber: "615998877",
    dialCode: "*712*",
    instructionsEn:
      "Dial *712*615998877*AMOUNT# on your Hormuud phone. Enter your PIN to complete the transfer.",
    instructionsSo:
      "Ka garaac *712*615998877*LACAGTA# taleefankaaga Hormuud. Geli PIN-kaaga si aad u dhammaystirto bixinta.",
    color: "#2F4EFF",
  },
  ZAAD: {
    id: "ZAAD",
    name: "ZAAD Service (Telesom)",
    nameSo: "Adeegga ZAAD (Telesom)",
    merchantNumber: "555223344",
    dialCode: "*120*",
    instructionsEn:
      "Dial *120*555223344*AMOUNT# on your Telesom phone. Enter your PIN to confirm payment.",
    instructionsSo:
      "Ka garaac *120*555223344*LACAGTA# taleefankaaga Telesom. Geli PIN-kaaga si aad u xaqiijiso lacag-bixinta.",
    color: "#FE974A",
  },
  SAHAL: {
    id: "SAHAL",
    name: "SAHAL (Golis)",
    nameSo: "SAHAL (Golis)",
    merchantNumber: "444112233",
    dialCode: "*999*",
    instructionsEn:
      "Dial *999*444112233*AMOUNT# on your Golis phone. Confirm transaction with your secret PIN.",
    instructionsSo:
      "Ka garaac *999*444112233*LACAGTA# taleefankaaga Golis. Xaqiiji lacag-bixinta adigoo gelinaya lambarkaaga sirta ah.",
    color: "#34BF87",
  },
};

export function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ANZ-ORD-${timestamp}-${rand}`;
}

export function generatePaymentReference(): string {
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `PAY-${rand}`;
}

export function generateDeliveryOtp(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

// 7. Validation Schemas
export const CheckoutInputSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name required").max(120),
  contactPhone: z.string().trim().min(6, "Valid phone number required").max(32),
  shippingAddress: z.string().trim().min(3, "Shipping address required").max(1000),
  items: z
    .array(
      z.object({
        productVariantId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid product variant"),
        branchId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid branch"),
        quantity: z.number().int().min(1).max(99),
        deliveryMethod: z.enum(["Anzaloti-Delivery", "Pickup"]).default("Anzaloti-Delivery"),
      })
    )
    .min(1, "Cart cannot be empty")
    .max(50, "Cart has too many line items"),
  notes: z.string().trim().max(1000).optional(),
});

export const ManualPaymentSubmitSchema = z.object({
  orderId: z.string().min(1, "Order ID required"),
  method: z.enum(["EVCPlus", "ZAAD", "SAHAL"]),
  senderPhone: z.string().min(6, "Sender phone number required"),
  referenceCode: z.string().min(3, "Payment reference code or transaction ID required"),
  amount: z.number().positive("Amount must be greater than 0"),
  screenshotUrl: z.string().optional(),
});

export const DisputeCreateSchema = z.object({
  orderId: z.string().min(1, "Order ID required"),
  reason: z.enum(["damaged", "incorrect", "not_as_described", "missing_item", "other"]),
  description: z.string().min(10, "Please describe the problem in detail (min 10 characters)"),
  evidenceUrls: z.array(z.string()).optional(),
});
