import { db } from "@/lib/db";

export function listAgents(userId: string) {
  return db.agent.findMany({
    where: { userId },
    include: { subscription: { select: { provider: true, plan: true } } },
    orderBy: { name: "asc" },
  });
}

export function getAgent(userId: string, id: string) {
  return db.agent.findFirst({ where: { userId, id } });
}
