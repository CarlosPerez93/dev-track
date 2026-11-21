import { describe, expect, it } from "vitest";
import { credentialsSchema, registrationSchema } from "@/features/auth/schema";

describe("validación de autenticación", () => {
  it("normaliza el correo y el nombre del registro", () => {
    expect(registrationSchema.parse({ name: " Ana ", email: " ANA@EXAMPLE.COM ", password: "password123" }))
      .toEqual({ name: "Ana", email: "ana@example.com", password: "password123" });
  });

  it("rechaza contraseñas demasiado cortas o que superan 72 bytes", () => {
    expect(credentialsSchema.safeParse({ email: "ana@example.com", password: "corta" }).success).toBe(false);
    expect(credentialsSchema.safeParse({ email: "ana@example.com", password: "á".repeat(37) }).success).toBe(false);
  });
});
