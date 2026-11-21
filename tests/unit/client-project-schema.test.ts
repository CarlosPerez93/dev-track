import { describe, expect, it } from "vitest";
import { clientSchema } from "@/features/clients/schema";
import { projectSchema } from "@/features/projects/schema";

describe("clientes y proyectos", () => {
  it("convierte tarifas a centavos sin errores de coma flotante", () => {
    const input = { name: "Cliente", contact: "", hourlyRate: "12,05", currency: "EUR" };
    expect(clientSchema.parse(input).hourlyRate).toBe(1205);
    expect(clientSchema.safeParse({ ...input, currency: "" }).success).toBe(false);
    expect(clientSchema.safeParse({ ...input, hourlyRate: "1.999" }).success).toBe(false);
  });

  it("valida la URL y normaliza el stack", () => {
    const input = { name: "Proyecto", clientId: "cliente", status: "active", repoUrl: "", stack: " React, , Node.js " };
    expect(projectSchema.parse(input).stack).toEqual(["React", "Node.js"]);
    expect(projectSchema.safeParse({ ...input, repoUrl: "ftp://example.com" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...input, repoUrl: "no es una url" }).success).toBe(false);
  });
});
