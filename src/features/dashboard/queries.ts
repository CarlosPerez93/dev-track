import { db } from "@/lib/db";
import { monthBounds } from "@/lib/costing";
import { getMonthlyCostsInTransaction } from "@/features/subscriptions/costs";

type Usage = { id: string; name: string; contributions: number };

export async function getDashboard(userId: string, month: string) {
  const { start, end } = monthBounds(month);
  return db.$transaction(async (tx) => {
    const [groups, costs] = await Promise.all([
      tx.contribution.groupBy({
        by: ["projectId", "agentId"],
        where: { userId, date: { gte: start, lt: end } },
        _count: { _all: true },
        _sum: { minutesSaved: true },
      }),
      getMonthlyCostsInTransaction(tx, userId, month),
    ]);
    const [projects, agents] = await Promise.all([
      tx.project.findMany({
        where: { userId, id: { in: groups.map((group) => group.projectId) } },
        select: { id: true, name: true, client: { select: { id: true, name: true } } },
      }),
      tx.agent.findMany({
        where: { userId, id: { in: groups.map((group) => group.agentId) } },
        select: { id: true, name: true },
      }),
    ]);
    const projectMap = new Map(projects.map((item) => [item.id, item]));
    const agentMap = new Map(agents.map((item) => [item.id, item]));
    const byAgent = new Map<string, Usage>();
    const byProject = new Map<string, Usage>();
    const byClient = new Map<string, Usage>();
    let contributions = 0;
    let minutes = 0;
    function add(map: Map<string, Usage>, id: string, name: string, count: number) {
      const item = map.get(id);
      map.set(id, { id, name, contributions: (item?.contributions ?? 0) + count });
    }
    for (const group of groups) {
      const project = projectMap.get(group.projectId);
      const agent = agentMap.get(group.agentId);
      if (!project || !agent) throw new Error("Las relaciones del dashboard son inconsistentes.");
      const count = group._count._all;
      contributions += count;
      minutes += group._sum.minutesSaved ?? 0;
      add(byAgent, agent.id, agent.name, count);
      add(byProject, project.id, project.name, count);
      add(byClient, project.client.id, project.client.name, count);
    }
    const sort = (items: Iterable<Usage>) => [...items].sort((a, b) => b.contributions - a.contributions || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
    const projectCosts = costs.projects.map((item) => {
      const project = projectMap.get(item.projectId);
      if (!project) throw new Error("No se encontró el proyecto del costo.");
      return { ...item, name: project.name, clientName: project.client.name };
    });
    const clientNames = new Map(projects.map((project) => [project.client.id, project.client.name]));
    const clientCosts = costs.clients.map((item) => {
      const name = clientNames.get(item.clientId);
      if (!name) throw new Error("No se encontró el cliente del costo.");
      return { ...item, name };
    });
    const totals = new Map<string, number>();
    for (const item of [...costs.clients, ...costs.unassigned]) {
      const cents = (totals.get(item.currency) ?? 0) + item.cents;
      if (!Number.isSafeInteger(cents)) throw new Error("El total de costos excede el límite permitido.");
      totals.set(item.currency, cents);
    }
    return {
      contributions, minutes,
      agents: sort(byAgent.values()), projects: sort(byProject.values()), clients: sort(byClient.values()),
      projectCosts, clientCosts, unassigned: costs.unassigned,
      totals: [...totals].map(([currency, cents]) => ({ currency, cents })),
    };
  }, { isolationLevel: "RepeatableRead" });
}
