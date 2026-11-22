import { describe, expect, it } from "vitest";
import { subscriptionSchema } from "@/features/subscriptions/schema";

const subscription = {
  provider: "Proveedor", plan: "Plan", monthlyCost: "20.05", currency: "USD",
  startedAt: "2026-01-01", renewalDate: "2026-02-01", endedAt: "",
};

describe("validación de suscripciones", () => {
  it("interpreta el importe y las fechas en UTC", () => {
    const parsed = subscriptionSchema.parse(subscription);
    expect(parsed.monthlyCost).toBe(2005);
    expect(parsed.startedAt.toISOString()).toBe("2026-01-01T00:00:00.000Z");
  });

  it("rechaza fechas inexistentes y fines anteriores al inicio", () => {
    expect(subscriptionSchema.safeParse({ ...subscription, startedAt: "2026-02-30" }).success).toBe(false);
    expect(subscriptionSchema.safeParse({ ...subscription, endedAt: "2025-12-31" }).success).toBe(false);
  });
});
