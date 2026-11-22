import { describe, expect, it } from "vitest";
import { contributionSchema, filterSchema } from "@/features/contributions/schema";
import { preferenceCookieNames } from "@/features/contributions/preferences";

const contribution = {
  projectId: "project", agentId: "agent", model: "Modelo", taskType: "feature",
  description: "Trabajo realizado", minutesSaved: "45", commitUrl: "", date: "2026-01-30",
};

describe("contribuciones", () => {
  it("valida datos y transforma los minutos y fecha", () => {
    const parsed = contributionSchema.parse(contribution);
    expect(parsed.minutesSaved).toBe(45);
    expect(parsed.date.toISOString()).toBe("2026-01-30T00:00:00.000Z");
    expect(contributionSchema.safeParse({ ...contribution, minutesSaved: "-1" }).success).toBe(false);
    expect(contributionSchema.safeParse({ ...contribution, commitUrl: "javascript:alert(1)" }).success).toBe(false);
  });

  it("rechaza rangos inválidos y separa preferencias por usuario", () => {
    expect(filterSchema.safeParse({ from: "2026-02-01", to: "2026-01-01" }).success).toBe(false);
    expect(filterSchema.safeParse({ taskType: "otro" }).success).toBe(false);
    expect(preferenceCookieNames("usuario-a")).not.toEqual(preferenceCookieNames("usuario-b"));
  });
});
