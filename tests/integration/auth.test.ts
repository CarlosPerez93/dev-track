import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString) throw new Error("TEST_DATABASE_URL no está configurada.");
const url = new URL(connectionString);
if (
  !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
  url.port !== "5433" ||
  url.pathname !== "/devtrack_test"
) {
  throw new Error("Las pruebas de integración requieren la base local devtrack_test.");
}

const email = `${randomUUID()}@example.test`;
let users: typeof import("../../src/features/auth/users");
let db: typeof import("../../src/lib/db").db;

beforeAll(async () => {
  process.env.DATABASE_URL = connectionString;
  users = await import("../../src/features/auth/users");
  db = (await import("../../src/lib/db")).db;
});

afterAll(async () => {
  if (db) {
    await db.user.deleteMany({ where: { email } });
    await db.$disconnect();
  }
});

describe("registro y autenticación", () => {
  it("crea una cuenta con agentes iniciales y verifica la contraseña", async () => {
    const created = await users.registerUser({
      name: "Prueba",
      email: email.toUpperCase(),
      password: "password123",
    });
    const saved = await db.user.findUniqueOrThrow({
      where: { id: created.id },
      include: { agents: true },
    });
    expect(saved.email).toBe(email);
    expect(saved.passwordHash).not.toBe("password123");
    expect(saved.agents.map((agent) => agent.name).sort()).toEqual(
      ["Claude Code", "Codex", "Cursor", "GitHub Copilot"].sort(),
    );
    expect(await users.authenticateUser({ email, password: "password123" })).toMatchObject({ id: created.id });
    expect(await users.authenticateUser({ email, password: "incorrecta" })).toBeNull();
    expect(await users.authenticateUser({ email: `missing-${email}`, password: "password123" })).toBeNull();
  });
});
