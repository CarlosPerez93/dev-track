import { db } from "@/lib/db";
import { calculateCosts, monthBounds } from "@/lib/costing";
import type { Prisma } from "@/generated/prisma/client";

export async function getMonthlyCostsInTransaction(tx: Prisma.TransactionClient, userId: string, month: string) {
  const { start, end } = monthBounds(month);
  const subscriptions = await tx.subscription.findMany({
    where: { userId, startedAt: { lt: end }, OR: [{ endedAt: null }, { endedAt: { gte: start } }] },
    select: { id: true, monthlyCostCents: true, currency: true, startedAt: true, endedAt: true },
  });
  const agents = await tx.agent.findMany({
    where: { userId, subscriptionId: { in: subscriptions.map((s) => s.id) } },
    select: { id: true, subscriptionId: true },
  });
  const subscriptionByAgent = new Map(agents.map((agent) => [agent.id, agent.subscriptionId]));
  const groups = await tx.contribution.groupBy({
    by: ["projectId", "agentId"],
    where: { userId, agentId: { in: agents.map((a) => a.id) }, date: { gte: start, lt: end } },
    _count: { _all: true },
  });
  const projects = await tx.project.findMany({
    where: { userId, id: { in: groups.map((group) => group.projectId) } },
    select: { id: true, clientId: true },
  });
  const clientByProject = new Map(projects.map((project) => [project.id, project.clientId]));
  const usage = groups.map((group) => {
    const subscriptionId = subscriptionByAgent.get(group.agentId);
    const clientId = clientByProject.get(group.projectId);
    if (!subscriptionId || !clientId) throw new Error("Las relaciones de costos son inconsistentes.");
    return { subscriptionId, projectId: group.projectId, clientId, count: group._count._all };
  });
  return calculateCosts(month, subscriptions, usage);
}

export async function getMonthlyCosts(userId: string, month: string) {
  return db.$transaction((tx) => getMonthlyCostsInTransaction(tx, userId, month), { isolationLevel: "RepeatableRead" });
}
