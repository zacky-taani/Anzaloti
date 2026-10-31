import { afterEach, describe, expect, it } from "vitest";
import { authorizeCronRequest } from "../lib/cron-auth";

const originalSecret = process.env.CRON_SECRET;

afterEach(() => {
  if (originalSecret === undefined) delete process.env.CRON_SECRET;
  else process.env.CRON_SECRET = originalSecret;
});

describe("cron endpoint authentication", () => {
  it("fails closed when the secret is not configured", () => {
    delete process.env.CRON_SECRET;
    const result = authorizeCronRequest(new Request("https://example.test/api/cron/job"));
    expect(result?.status).toBe(503);
  });

  it("rejects requests without the configured bearer secret", () => {
    process.env.CRON_SECRET = "test-only-random-secret";
    const result = authorizeCronRequest(new Request("https://example.test/api/cron/job", {
      headers: { authorization: "Bearer incorrect" },
    }));
    expect(result?.status).toBe(401);
  });

  it("accepts the configured bearer secret", () => {
    process.env.CRON_SECRET = "test-only-random-secret";
    const result = authorizeCronRequest(new Request("https://example.test/api/cron/job", {
      headers: { authorization: "Bearer test-only-random-secret" },
    }));
    expect(result).toBeNull();
  });
});
