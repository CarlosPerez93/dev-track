import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, it } from "vitest";

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString) throw new Error("TEST_DATABASE_URL no está configurada.");
const url = new URL(connectionString);
if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || url.port !== "5433" || url.pathname !== "/devtrack_test") {
  throw new Error("Las pruebas de integración requieren la base local devtrack_test.");
}

const owner = randomUUID();
const other = randomUUID();
let db: typeof import("../../src/lib/db").db;
let getMonthlyCosts: typeof import("../../src/features/subscriptions/costs").getMonthlyCosts;
let getDashboard: typeof import("../../src/features/dashboard/queries").getDashboard;

beforeAll(async () => {
  process.env.DATABASE_URL = connectionString;
  db = (await import("../../src/lib/db")).db;
  getMonthlyCosts = (await import("../../src/features/subscriptions/costs")).getMonthlyCosts;
  getDashboard = (await import("../../src/features/dashboard/queries")).getDashboard;
  await db.user.createMany({ data: [owner, other].map((id) => ({ id, email: `${id}@example.test`, passwordHash: "hash" })) });
});

afterAll(async () => {
  if (db) {
    const where = { userId: { in: [owner, other] } };
    await db.contribution.deleteMany({ where });
    await db.agent.deleteMany({ where });
    await db.project.deleteMany({ where });
    await db.client.deleteMany({ where });
    await db.subscription.deleteMany({ where });
    await db.user.deleteMany({ where: { id: { in: [owner, other] } } });
    await db.$disconnect();
  }
});

it("recalcula el histórico con vínculos y precios actuales, aislado por usuario", async () => {
  const client = await db.client.create({ data: { userId: owner, name: "Cliente" } });
  const project = await db.project.create({ data: { userId: owner, clientId: client.id, name: "Proyecto", stack: [] } });
  const otherProject = await db.project.create({ data: { userId: owner, clientId: client.id, name: "Otro", stack: [] } });
  const dates = { startedAt: new Date("2026-01-01Z"), renewalDate: new Date("2026-02-01Z") };
  const usd = await db.subscription.create({ data: { userId: owner, provider: "A", plan: "Pro", monthlyCostCents: 101, currency: "USD", ...dates } });
  const eur = await db.subscription.create({ data: { userId: owner, provider: "B", plan: "Pro", monthlyCostCents: 200, currency: "EUR", ...dates } });
  const agent = await db.agent.create({ data: { userId: owner, name: "Agente", subscriptionId: usd.id } });
  await db.contribution.createMany({ data: ["2026-02-01Z", "2026-02-28Z"].map((date, index) => ({
    userId: owner, projectId: project.id, agentId: agent.id, model: "M", taskType: "docs", description: "Trabajo", date: new Date(date), minutesSaved: index === 0 ? 15 : 25,
  })) });
  await db.contribution.create({ data: {
    userId: owner, projectId: otherProject.id, agentId: agent.id, model: "M", taskType: "docs",
    description: "Mes siguiente", date: new Date("2026-03-01Z"),
  } });
  const initial = await getMonthlyCosts(owner, "2026-02");
  expect(initial.projects).toEqual([{ projectId: project.id, clientId: client.id, currency: "USD", cents: 101 }]);
  expect(initial.unassigned).toEqual([{ currency: "EUR", cents: 200 }]);
  expect((await getMonthlyCosts(other, "2026-02")).allocations).toEqual([]);
  const dashboard = await getDashboard(owner, "2026-02");
  expect(dashboard.contributions).toBe(2);
  expect(dashboard.minutes).toBe(40);
  expect(dashboard.agents).toEqual([{ id: agent.id, name: "Agente", contributions: 2 }]);
  expect(dashboard.projects).toEqual([{ id: project.id, name: "Proyecto", contributions: 2 }]);
  expect(dashboard.clients).toEqual([{ id: client.id, name: "Cliente", contributions: 2 }]);
  expect(dashboard.totals).toEqual(expect.arrayContaining([
    { currency: "USD", cents: 101 }, { currency: "EUR", cents: 200 },
  ]));
  expect(dashboard.projectCosts).toEqual([{
    projectId: project.id, clientId: client.id, name: "Proyecto", clientName: "Cliente", currency: "USD", cents: 101,
  }]);
  expect((await getDashboard(other, "2026-02")).contributions).toBe(0);
  await db.agent.update({ where: { id: agent.id }, data: { subscriptionId: eur.id } });
  await db.subscription.update({ where: { id: eur.id }, data: { monthlyCostCents: 300 } });
  const changed = await getMonthlyCosts(owner, "2026-02");
  expect(changed.projects).toEqual([{ projectId: project.id, clientId: client.id, currency: "EUR", cents: 300 }]);
  expect(changed.unassigned).toEqual([{ currency: "USD", cents: 101 }]);
  const updatedDashboard = await getDashboard(owner, "2026-02");
  expect(updatedDashboard.clientCosts).toEqual([{ clientId: client.id, name: "Cliente", currency: "EUR", cents: 300 }]);
  expect(updatedDashboard.unassigned).toEqual([{ currency: "USD", cents: 101 }]);
  expect((await getMonthlyCosts(owner, "2026-04")).unassigned).toHaveLength(2);
});
