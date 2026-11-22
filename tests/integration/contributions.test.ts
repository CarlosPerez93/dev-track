import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString) throw new Error("TEST_DATABASE_URL no está configurada.");
const url = new URL(connectionString);
if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || url.port !== "5433" || url.pathname !== "/devtrack_test") {
  throw new Error("Las pruebas de integración requieren la base local devtrack_test.");
}

const owner = randomUUID();
const other = randomUUID();
let db: typeof import("../../src/lib/db").db;
let mutations: typeof import("../../src/features/contributions/mutations");
let queries: typeof import("../../src/features/contributions/queries");

beforeAll(async () => {
  process.env.DATABASE_URL = connectionString;
  db = (await import("../../src/lib/db")).db;
  mutations = await import("../../src/features/contributions/mutations");
  queries = await import("../../src/features/contributions/queries");
  await db.user.createMany({
    data: [owner, other].map((id) => ({ id, email: `${id}@example.test`, passwordHash: "hash" })),
  });
});

afterAll(async () => {
  if (db) {
    await db.contribution.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.project.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.client.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.agent.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.user.deleteMany({ where: { id: { in: [owner, other] } } });
    await db.$disconnect();
  }
});

describe("registro de contribuciones", () => {
  it("filtra datos propios, permite editar y borrar y rechaza referencias ajenas", async () => {
    const client = await db.client.create({ data: { userId: owner, name: "Cliente" } });
    const project = await db.project.create({ data: { userId: owner, clientId: client.id, name: "Proyecto", stack: [] } });
    const agent = await db.agent.create({ data: { userId: owner, name: "Agente" } });
    const foreignAgent = await db.agent.create({ data: { userId: other, name: "Ajeno" } });
    const input = {
      projectId: project.id, agentId: agent.id, model: "Modelo", taskType: "tests" as const,
      description: "Prueba", minutesSaved: 30, commitUrl: "", date: new Date("2026-01-12T00:00:00Z"),
    };
    const contribution = await mutations.createContribution(owner, input);
    await mutations.createContribution(owner, { ...input, taskType: "docs", date: new Date("2026-02-01T00:00:00Z") });
    expect(await queries.getContribution(other, contribution.id)).toBeNull();
    expect(await queries.listContributions(other)).toHaveLength(0);
    expect(await queries.listContributions(owner, { projectId: project.id, agentId: agent.id, taskType: "tests", from: input.date, to: input.date })).toHaveLength(1);
    expect(await mutations.updateContribution(other, contribution.id, input)).toBe(false);
    expect(await mutations.deleteContribution(other, contribution.id)).toBe(false);
    await expect(mutations.createContribution(owner, { ...input, agentId: foreignAgent.id }))
      .rejects.toMatchObject({ code: "P2003" });
    expect(await mutations.updateContribution(owner, contribution.id, { ...input, description: "Editado" })).toBe(true);
    expect((await queries.getContribution(owner, contribution.id))?.description).toBe("Editado");
    expect(await mutations.deleteContribution(owner, contribution.id)).toBe(true);
  });
});
