import { describe, it, expect } from "vitest";
import { UserRole, ShopStatus, OrderStatus, PaymentStatus } from "../types";

describe("Anzaloti Core Domain Enums", () => {
  it("should have correct UserRole definitions", () => {
    expect(UserRole.SystemAdmin).toBe("SystemAdmin");
    expect(UserRole.ShopOwner).toBe("ShopOwner");
    expect(UserRole.Courier).toBe("Courier");
    expect(UserRole.Customer).toBe("Customer");
  });

  it("should have correct ShopStatus definitions", () => {
    expect(ShopStatus.Pending).toBe("Pending");
    expect(ShopStatus.Approved).toBe("Approved");
    expect(ShopStatus.Rejected).toBe("Rejected");
  });

  it("should have correct OrderStatus definitions", () => {
    expect(OrderStatus.PendingPayment).toBe("PendingPayment");
    expect(OrderStatus.ReadyForPickup).toBe("ReadyForPickup");
    expect(OrderStatus.Delivered).toBe("Delivered");
  });

  it("should have correct PaymentStatus definitions", () => {
    expect(PaymentStatus.PendingVerification).toBe("PendingVerification");
    expect(PaymentStatus.Confirmed).toBe("Confirmed");
  });
});
