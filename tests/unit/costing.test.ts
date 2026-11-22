import { describe, expect, it } from "vitest";
import { calculateCosts, monthBounds, type CostSubscription } from "@/lib/costing";

const subscription: CostSubscription = {
  id: "s", monthlyCostCents: 101, currency: "USD",
  startedAt: new Date("2026-01-31T00:00:00Z"), endedAt: new Date("2026-03-01T00:00:00Z"),
};

describe("prorrateo mensual", () => {
  it("reparte centavos por contribución y resuelve empates por id", () => {
    const result = calculateCosts("2026-02", [subscription], [
      { subscriptionId: "s", projectId: "b", clientId: "c", count: 1 },
      { subscriptionId: "s", projectId: "a", clientId: "c", count: 1 },
      { subscriptionId: "s", projectId: "b", clientId: "c", count: 1 },
    ]);
    expect(result.allocations[0].projects).toEqual([
      { projectId: "a", clientId: "c", cents: 34 },
      { projectId: "b", clientId: "c", cents: 67 },
    ]);
    expect(result.clients).toEqual([{ clientId: "c", currency: "USD", cents: 101 }]);
    const tie = calculateCosts("2026-02", [{ ...subscription, monthlyCostCents: 1 }], [
      { subscriptionId: "s", projectId: "b", clientId: "c", count: 1 },
      { subscriptionId: "s", projectId: "a", clientId: "c", count: 1 },
    ]);
    expect(tie.allocations[0].projects).toEqual([
      { projectId: "a", clientId: "c", cents: 1 },
      { projectId: "b", clientId: "c", cents: 0 },
    ]);
  });

  it("cuenta el mes completo por cualquier día activo y separa monedas y costos sin uso", () => {
    const result = calculateCosts("2026-03", [
      subscription,
      { ...subscription, id: "eur", currency: "EUR", monthlyCostCents: 250, startedAt: new Date("2026-03-31T00:00:00Z"), endedAt: null },
      { ...subscription, id: "future", startedAt: new Date("2026-04-01T00:00:00Z"), endedAt: null },
      { ...subscription, id: "past", endedAt: new Date("2026-02-28T00:00:00Z") },
    ], [{ subscriptionId: "s", projectId: "p", clientId: "c", count: 3 }]);
    expect(result.projects).toEqual([{ projectId: "p", clientId: "c", currency: "USD", cents: 101 }]);
    expect(result.unassigned).toEqual([{ currency: "EUR", cents: 250 }]);
    expect(result.allocations).toHaveLength(2);
    expect(calculateCosts("2026-04", [subscription], []).allocations).toHaveLength(0);
  });

  it("no suma distintas monedas aunque correspondan al mismo proyecto y cliente", () => {
    const result = calculateCosts("2026-02", [
      subscription, { ...subscription, id: "eur", currency: "EUR", monthlyCostCents: 50 },
    ], [
      { subscriptionId: "s", projectId: "p", clientId: "c", count: 1 },
      { subscriptionId: "eur", projectId: "p", clientId: "c", count: 2 },
    ]);
    expect(result.projects).toEqual([
      { projectId: "p", clientId: "c", currency: "USD", cents: 101 },
      { projectId: "p", clientId: "c", currency: "EUR", cents: 50 },
    ]);
    expect(result.clients).toEqual([
      { clientId: "c", currency: "USD", cents: 101 },
      { clientId: "c", currency: "EUR", cents: 50 },
    ]);
  });

  it("valida meses, datos monetarios y conteos", () => {
    expect(monthBounds("2024-02").end.toISOString()).toBe("2024-03-01T00:00:00.000Z");
    expect(monthBounds("2026-12").end.toISOString()).toBe("2027-01-01T00:00:00.000Z");
    expect(() => monthBounds("2026-13")).toThrow();
    expect(() => calculateCosts("2026-02", [{ ...subscription, monthlyCostCents: -1 }], [])).toThrow();
    expect(() => calculateCosts("2026-02", [subscription], [{ subscriptionId: "s", projectId: "p", clientId: "c", count: 0 }])).toThrow();
  });
});
