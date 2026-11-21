import { randomUUID } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { afterAll, beforeEach, afterEach, describe, expect, it } from "vitest";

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

const pool = new Pool({ connectionString });
let client: PoolClient;
let owner: string;
let other: string;
let clientId: string;

beforeEach(async () => {
  client = await pool.connect();
  await client.query("BEGIN");
  owner = randomUUID();
  other = randomUUID();
  clientId = randomUUID();
  await client.query(
    'INSERT INTO "User" (id, email, "passwordHash") VALUES ($1, $2, $3), ($4, $5, $3)',
    [owner, `${owner}@example.test`, "hash", other, `${other}@example.test`],
  );
  await client.query(
    'INSERT INTO "Client" (id, "userId", name) VALUES ($1, $2, $3)',
    [clientId, owner, "Cliente"],
  );
});

afterEach(async () => {
  if (client) {
    await client.query("ROLLBACK");
    client.release();
  }
});

afterAll(async () => {
  await pool.end();
});

describe("restricciones de propiedad", () => {
  it("permite proyectos y clientes del mismo usuario", async () => {
    await expect(
      client.query(
        'INSERT INTO "Project" (id, "userId", "clientId", name, stack) VALUES ($1, $2, $3, $4, $5)',
        [randomUUID(), owner, clientId, "Proyecto", []],
      ),
    ).resolves.toMatchObject({ rowCount: 1 });
  });

  it("impide asignar a un proyecto el cliente de otro usuario", async () => {
    await expect(
      client.query(
        'INSERT INTO "Project" (id, "userId", "clientId", name, stack) VALUES ($1, $2, $3, $4, $5)',
        [randomUUID(), other, clientId, "Proyecto", []],
      ),
    ).rejects.toMatchObject({ code: "23503" });
  });

  it("impide borrar un cliente que tiene proyectos", async () => {
    await client.query(
      'INSERT INTO "Project" (id, "userId", "clientId", name, stack) VALUES ($1, $2, $3, $4, $5)',
      [randomUUID(), owner, clientId, "Proyecto", []],
    );
    await expect(
      client.query('DELETE FROM "Client" WHERE id = $1', [clientId]),
    ).rejects.toMatchObject({ code: "23503" });
  });

  it("impide vincular un agente a una suscripción de otro usuario", async () => {
    const subscriptionId = randomUUID();
    await client.query(
      'INSERT INTO "Subscription" (id, "userId", provider, plan, "monthlyCostCents", currency, "renewalDate", "startedAt") VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE, CURRENT_DATE)',
      [subscriptionId, owner, "Proveedor", "Plan", 1000, "USD"],
    );
    await expect(
      client.query(
        'INSERT INTO "Agent" (id, "userId", "subscriptionId", name) VALUES ($1, $2, $3, $4)',
        [randomUUID(), other, subscriptionId, "Agente"],
      ),
    ).rejects.toMatchObject({ code: "23503" });
  });

  it("impide registrar contribuciones con agentes de otro usuario", async () => {
    const projectId = randomUUID();
    const agentId = randomUUID();
    await client.query(
      'INSERT INTO "Project" (id, "userId", "clientId", name, stack) VALUES ($1, $2, $3, $4, $5)',
      [projectId, owner, clientId, "Proyecto", []],
    );
    await client.query(
      'INSERT INTO "Agent" (id, "userId", name) VALUES ($1, $2, $3)',
      [agentId, other, "Agente"],
    );
    await expect(
      client.query(
        'INSERT INTO "Contribution" (id, "userId", "projectId", "agentId", model, "taskType", description, date) VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_DATE)',
        [randomUUID(), owner, projectId, agentId, "Modelo", "feature", "Trabajo"],
      ),
    ).rejects.toMatchObject({ code: "23503" });
  });
});
