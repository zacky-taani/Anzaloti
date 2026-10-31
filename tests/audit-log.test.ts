import { describe, expect, it, vi } from "vitest";
import { recordAuditEvent } from "../lib/audit-log";

describe("recordAuditEvent", () => {
  it("writes a success event with the supplied actor and entity metadata", async () => {
    const create = vi.fn().mockResolvedValue({ id: "event-id" });

    await recordAuditEvent(
      {
        actorId: "admin-id",
        actorRole: "SystemAdmin",
        action: "shop.approved",
        entityType: "Shop",
        entityId: "shop-id",
      },
      { auditEvent: { create } }
    );

    expect(create).toHaveBeenCalledWith({
      data: {
        actorId: "admin-id",
        actorRole: "SystemAdmin",
        action: "shop.approved",
        entityType: "Shop",
        entityId: "shop-id",
        outcome: "success",
      },
    });
  });

  it("does not suppress audit storage failures", async () => {
    const create = vi.fn().mockRejectedValue(new Error("audit storage unavailable"));

    await expect(
      recordAuditEvent(
        { action: "refund.approve", entityType: "RefundRecord", entityId: "refund-id" },
        { auditEvent: { create } }
      )
    ).rejects.toThrow("Failed to persist the audit event.");
  });

  it("requires the dedicated audit database instead of falling back to the application URI", async () => {
    vi.stubEnv("AUDIT_MONGODB_URI", "");
    vi.stubEnv("MONGODB_URI", "mongodb://application-database");

    try {
      await expect(
        recordAuditEvent({ action: "shop.approved", entityType: "Shop" })
      ).rejects.toThrow("AUDIT_MONGODB_URI must be configured");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
