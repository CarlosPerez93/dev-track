import { db } from "@/lib/db";
import type { ContributionFilter } from "./schema";

export function listContributions(userId: string, filter: ContributionFilter = {}) {
  return db.contribution.findMany({
    where: {
      userId,
      ...(filter.projectId && { projectId: filter.projectId }),
      ...(filter.agentId && { agentId: filter.agentId }),
      ...(filter.taskType && { taskType: filter.taskType }),
      ...(filter.from || filter.to ? {
        date: { ...(filter.from && { gte: filter.from }), ...(filter.to && { lte: filter.to }) },
      } : {}),
    },
    include: { project: { select: { name: true } }, agent: { select: { name: true } } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
}

export function getContribution(userId: string, id: string) {
  return db.contribution.findFirst({ where: { userId, id } });
}
