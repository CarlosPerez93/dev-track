import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const demoEmail = "demo@devtrack.local";
const demoId = "devtrack-demo-user";
const demoPassword = "DevTrackDemo2026!";
const url = process.env.DATABASE_URL;

if (!url) throw new Error("DATABASE_URL no está configurada.");

const database = new URL(url);
if (
  process.env.NODE_ENV === "production" ||
  !["localhost", "127.0.0.1", "[::1]"].includes(database.hostname) ||
  database.port !== "5433" ||
  database.pathname !== "/devtrack"
) {
  throw new Error("El seed demo solo puede ejecutarse contra la base local de DevTrack.");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

async function main() {
  const passwordHash = await hash(demoPassword, 12);
  const today = new Date();
  const date = (daysAgo: number) =>
    new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - daysAgo));
  const clients = [
    { id: "demo-client-1", name: "Estudio Nube", contact: "hola@estudionube.example", hourlyRateCents: 6500, currency: "EUR" },
    { id: "demo-client-2", name: "Mercado Verde", contact: "equipo@mercadoverde.example", hourlyRateCents: 8000, currency: "EUR" },
    { id: "demo-client-3", name: "Aula Abierta", contact: "contacto@aulaabierta.example", hourlyRateCents: 7000, currency: "USD" },
  ];
  const projects = [
    { id: "demo-project-1", clientId: clients[0].id, name: "Portal de clientes", stack: ["Next.js", "PostgreSQL"] },
    { id: "demo-project-2", clientId: clients[0].id, name: "API de reservas", stack: ["TypeScript", "Node.js"] },
    { id: "demo-project-3", clientId: clients[1].id, name: "Tienda online", stack: ["React", "PostgreSQL"] },
    { id: "demo-project-4", clientId: clients[1].id, name: "Panel de inventario", stack: ["Next.js", "Prisma"] },
    { id: "demo-project-5", clientId: clients[2].id, name: "Campus virtual", stack: ["TypeScript", "PostgreSQL"] },
  ];
  const subscriptions = [
    { id: "demo-subscription-1", provider: "Anthropic", plan: "Claude Max", monthlyCostCents: 10000, currency: "USD" },
    { id: "demo-subscription-2", provider: "Cursor", plan: "Cursor Pro", monthlyCostCents: 2000, currency: "USD" },
    { id: "demo-subscription-3", provider: "GitHub", plan: "GitHub Copilot", monthlyCostCents: 1000, currency: "USD" },
  ];
  const agents = [
    { id: "demo-agent-1", name: "Claude Code", subscriptionId: subscriptions[0].id },
    { id: "demo-agent-2", name: "Cursor", subscriptionId: subscriptions[1].id },
    { id: "demo-agent-3", name: "GitHub Copilot", subscriptionId: subscriptions[2].id },
    { id: "demo-agent-4", name: "Codex", subscriptionId: null },
  ];
  const tasks = [
    { taskType: "feature", description: "Implementar un formulario de alta con validación." },
    { taskType: "bugfix", description: "Corregir el manejo de errores en una consulta." },
    { taskType: "refactor", description: "Simplificar la lógica de acceso a datos." },
    { taskType: "tests", description: "Añadir pruebas para el flujo principal." },
    { taskType: "docs", description: "Documentar la configuración del proyecto." },
  ];
  const models = ["Claude Sonnet", "Auto", "GPT-4.1", "Codex"];

  await prisma.$transaction(async (tx) => {
    const existing = await tx.user.findFirst({
      where: { OR: [{ id: demoId }, { email: demoEmail }] },
    });
    if (existing) {
      if (existing.id !== demoId || existing.email !== demoEmail) {
        throw new Error("La identidad demo ya está ocupada por otro usuario.");
      }
      console.log("El usuario demo ya existe; no se modificaron sus datos.");
      return;
    }

    await tx.user.create({ data: { id: demoId, email: demoEmail, name: "Usuario Demo", passwordHash } });
    await tx.client.createMany({ data: clients.map((client) => ({ ...client, userId: demoId })) });
    await tx.project.createMany({ data: projects.map((project) => ({ ...project, userId: demoId })) });
    await tx.subscription.createMany({
      data: subscriptions.map((subscription) => ({
        ...subscription,
        userId: demoId,
        startedAt: date(90),
        renewalDate: date(-10),
      })),
    });
    await tx.agent.createMany({ data: agents.map((agent) => ({ ...agent, userId: demoId, isDefault: true })) });
    await tx.contribution.createMany({
      data: Array.from({ length: 30 }, (_, index) => ({
        id: `demo-contribution-${index + 1}`,
        userId: demoId,
        projectId: projects[index % projects.length].id,
        agentId: agents[index % agents.length].id,
        model: models[index % models.length],
        ...tasks[index % tasks.length],
        minutesSaved: 20 + (index % 6) * 10,
        date: date(index),
      })),
    });
    console.log("Datos demo creados.");
  });
}

main()
  .catch((error: unknown) => {
    console.error("No se pudo crear el seed demo:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
