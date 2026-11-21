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
let clients: typeof import("../../src/features/clients/mutations");
let clientQueries: typeof import("../../src/features/clients/queries");
let projects: typeof import("../../src/features/projects/mutations");
let projectQueries: typeof import("../../src/features/projects/queries");

beforeAll(async () => {
  process.env.DATABASE_URL = connectionString;
  db = (await import("../../src/lib/db")).db;
  clients = await import("../../src/features/clients/mutations");
  clientQueries = await import("../../src/features/clients/queries");
  projects = await import("../../src/features/projects/mutations");
  projectQueries = await import("../../src/features/projects/queries");
  await db.user.createMany({
    data: [owner, other].map((id) => ({ id, email: `${id}@example.test`, passwordHash: "hash" })),
  });
});

afterAll(async () => {
  if (db) {
    await db.contribution.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.project.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.client.deleteMany({ where: { userId: { in: [owner, other] } } });
    await db.user.deleteMany({ where: { id: { in: [owner, other] } } });
    await db.$disconnect();
  }
});

describe("gestión aislada de clientes y proyectos", () => {
  it("restringe lecturas, cambios, relaciones y borrados entre usuarios", async () => {
    const clientInput = { name: "Cliente", contact: "", hourlyRate: 1205, currency: "EUR" } as const;
    const client = await clients.createClient(owner, clientInput);
    const projectInput = { name: "Proyecto", clientId: client.id, status: "active", repoUrl: "", stack: ["React"] } as const;
    const project = await projects.createProject(owner, { ...projectInput, stack: [...projectInput.stack] });
    expect(await clientQueries.listClients(other)).toEqual([]);
    expect(await projectQueries.listProjects(other)).toEqual([]);
    expect(await clientQueries.getClient(other, client.id)).toBeNull();
    expect(await projectQueries.getProject(other, project.id)).toBeNull();
    expect(await clients.updateClient(other, client.id, clientInput)).toBe(false);
    expect(await clients.updateClient(owner, client.id, { ...clientInput, name: "Cliente actualizado" })).toBe(true);
    expect((await clientQueries.getClient(owner, client.id))?.name).toBe("Cliente actualizado");
    expect(await projects.deleteProject(other, project.id)).toBe(false);
    await expect(projects.createProject(other, { ...projectInput, stack: [...projectInput.stack] }))
      .rejects.toMatchObject({ code: "P2003" });
    await expect(clients.deleteClient(owner, client.id)).rejects.toMatchObject({ code: "P2003" });
    expect(await projects.updateProject(owner, project.id, { ...projectInput, status: "done", stack: [...projectInput.stack] })).toBe(true);
    expect((await projectQueries.getProject(owner, project.id))?.status).toBe("done");
    expect(await projects.deleteProject(owner, project.id)).toBe(true);
    expect(await clients.deleteClient(owner, client.id)).toBe(true);
  });

  it("impide eliminar un proyecto con contribuciones", async () => {
    const client = await clients.createClient(owner, { name: "Cliente", contact: "", hourlyRate: "", currency: "" });
    const project = await projects.createProject(owner, {
      name: "Proyecto", clientId: client.id, status: "active", repoUrl: "", stack: [],
    });
    const agent = await db.agent.create({ data: { userId: owner, name: "Agente" } });
    await db.contribution.create({
      data: {
        userId: owner,
        projectId: project.id,
        agentId: agent.id,
        model: "Modelo",
        taskType: "feature",
        description: "Trabajo",
        date: new Date(),
      },
    });
    await expect(projects.deleteProject(owner, project.id)).rejects.toMatchObject({ code: "P2003" });
  });
});
