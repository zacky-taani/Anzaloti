/**
 * Anzaloti — Shared Types & Enums
 * Source: Analysis.md and plan.md §0.6
 */

export enum UserRole {
  SystemAdmin = "SystemAdmin",
  SystemStaff = "SystemStaff",
  ShopOwner = "ShopOwner",
  ShopStaff = "ShopStaff",
  Courier = "Courier",
  Customer = "Customer",
}

export enum ShopStatus {
  Pending = "Pending",
  Approved = "Approved",
  Rejected = "Rejected",
  Suspended = "Suspended",
  Closed = "Closed",
}

export enum OrderStatus {
  PendingPayment = "PendingPayment",
  Paid = "Paid",
  Processing = "Processing",
  ReadyForPickup = "ReadyForPickup",
  Delivered = "Delivered",
  Completed = "Completed",
  Cancelled = "Cancelled",
  Expired = "Expired",
}

export enum PaymentStatus {
  Pending = "Pending",
  PendingVerification = "PendingVerification",
  Confirmed = "Confirmed",
  Failed = "Failed",
  Refunded = "Refunded",
}

export enum PaymentMethod {
  EVCPlus = "EVC_PLUS",
  ZAAD = "ZAAD",
  SAHAL = "SAHAL",
  CashOnDelivery = "CASH_ON_DELIVERY",
}

export enum StockMovementType {
  Sale = "Sale",
  Restock = "Restock",
  TransferOut = "TransferOut",
  TransferIn = "TransferIn",
  Adjustment = "Adjustment",
  WriteOff = "WriteOff",
}

export enum ShopPlan {
  Starter = "Starter",
  Standard = "Standard",
  Premium = "Premium",
}

export enum ShopDocumentType {
  TradeLicense = "TradeLicense",
  NationalId = "NationalId",
  Passport = "Passport",
  ProofOfAddress = "ProofOfAddress",
  Other = "Other",
}

export enum ExtraDocumentStatus {
  Pending = "Pending",
  Fulfilled = "Fulfilled",
  Overdue = "Overdue",
}

export interface UserSession {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  shopId?: string;
  courierId?: string;
  customRoleId?: string;
  branchIds?: string[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

