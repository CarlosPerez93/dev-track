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

const owner = randomUUID();
const other = randomUUID();
let db: typeof import("../../src/lib/db").db;
let subscriptions: typeof import("../../src/features/subscriptions/mutations");
let subscriptionQueries: typeof import("../../src/features/subscriptions/queries");
let agents: typeof import("../../src/features/agents/mutations");
let agentQueries: typeof import("../../src/features/agents/queries");

beforeAll(async () => {
  process.env.DATABASE_URL = connectionString;
  db = (await import("../../src/lib/db")).db;
  subscriptions = await import("../../src/features/subscriptions/mutations");
  subscriptionQueries = await import("../../src/features/subscriptions/queries");
  agents = await import("../../src/features/agents/mutations");
  agentQueries = await import("../../src/features/agents/queries");
  await db.user.createMany({
    data: [owner, other].map((id) => ({ id, email: `${id}@example.test`, passwordHash: "hash" })),
  });
});

afterAll(async () => {
  if (db) {
    await db.contribution.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.agent.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.project.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.client.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.subscription.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.user.deleteMany({ where: { id: { in: [owner, other] } } });
    await db.$disconnect();
  }
});

describe("suscripciones y agentes", () => {
  it("permite vincular, desvincular y finalizar sin permitir acceso cruzado", async () => {
    const input = {
      provider: "Proveedor", plan: "Pro", monthlyCost: 2000, currency: "USD" as const,
      startedAt: new Date("2026-01-01T00:00:00Z"),
      renewalDate: new Date("2026-02-01T00:00:00Z"), endedAt: "" as const,
    };
    const subscription = await subscriptions.createSubscription(owner, input);
    const agent = await agents.createAgent(owner, { name: "Agente", subscriptionId: subscription.id });
    expect(await subscriptionQueries.getSubscription(other, subscription.id)).toBeNull();
    expect(await agentQueries.getAgent(other, agent.id)).toBeNull();
    expect(await subscriptions.updateSubscription(other, subscription.id, input)).toBe(false);
    expect(await agents.updateAgent(other, agent.id, { name: "Otro", subscriptionId: "" })).toBe(false);
    await expect(agents.createAgent(other, { name: "Ajeno", subscriptionId: subscription.id }))
      .rejects.toMatchObject({ code: "P2003" });
    expect(await subscriptions.updateSubscription(owner, subscription.id, {
      ...input, endedAt: new Date("2026-03-01T00:00:00Z"),
    })).toBe(true);
    expect((await subscriptionQueries.getSubscription(owner, subscription.id))?.endedAt?.toISOString())
      .toBe("2026-03-01T00:00:00.000Z");
    expect(await agents.updateAgent(owner, agent.id, { name: "Agente", subscriptionId: "" })).toBe(true);
    expect((await agentQueries.getAgent(owner, agent.id))?.subscriptionId).toBeNull();
    expect(await agents.deleteAgent(owner, agent.id)).toBe(true);
  });

  it("no elimina agentes con contribuciones", async () => {
    const client = await db.client.create({ data: { userId: owner, name: "Cliente" } });
    const project = await db.project.create({ data: { userId: owner, clientId: client.id, name: "Proyecto", stack: [] } });
    const agent = await agents.createAgent(owner, { name: "Agente", subscriptionId: "" });
    await db.contribution.create({
      data: { userId: owner, projectId: project.id, agentId: agent.id, model: "Modelo", taskType: "docs", description: "Trabajo", date: new Date() },
    });
    await expect(agents.deleteAgent(owner, agent.id)).rejects.toMatchObject({ code: "P2003" });
  });
});
