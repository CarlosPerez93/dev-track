export type CostSubscription = {
  id: string;
  monthlyCostCents: number;
  currency: string;
  startedAt: Date;
  endedAt: Date | null;
};

export type CostUsage = {
  subscriptionId: string;
  projectId: string;
  clientId: string;
  count: number;
};

export function isValidMonth(month: string) {
  return /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(month);
}

export function monthBounds(month: string) {
  if (!isValidMonth(month)) {
    throw new Error("El mes debe tener el formato AAAA-MM.");
  }
  const start = new Date(`${month}-01T00:00:00.000Z`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  return { start, end };
}

function safeNumber(value: bigint) {
  const result = Number(value);
  if (!Number.isSafeInteger(result)) throw new Error("El total de costos excede el límite permitido.");
  return result;
}

export function calculateCosts(month: string, subscriptions: CostSubscription[], usage: CostUsage[]) {
  const { start, end } = monthBounds(month);
  const active = subscriptions.filter((s) => s.startedAt < end && (!s.endedAt || s.endedAt >= start));
  const projects = new Map<string, { projectId: string; clientId: string; currency: string; cents: bigint }>();
  const clients = new Map<string, { clientId: string; currency: string; cents: bigint }>();
  const unassigned = new Map<string, bigint>();
  const allocations = active.map((subscription) => {
    if (!Number.isSafeInteger(subscription.monthlyCostCents) || subscription.monthlyCostCents < 0) {
      throw new Error("Costo de suscripción no válido.");
    }
    if (!["EUR", "USD"].includes(subscription.currency)) throw new Error("Moneda de suscripción no válida.");
    const counts = new Map<string, { projectId: string; clientId: string; count: bigint }>();
    for (const item of usage) {
      if (item.subscriptionId !== subscription.id) continue;
      if (!Number.isSafeInteger(item.count) || item.count <= 0) throw new Error("Conteo de contribuciones no válido.");
      const current = counts.get(item.projectId);
      if (current && current.clientId !== item.clientId) throw new Error("Cliente de proyecto inconsistente.");
      counts.set(item.projectId, { ...item, count: (current?.count ?? BigInt(0)) + BigInt(item.count) });
    }
    const cost = BigInt(subscription.monthlyCostCents);
    const total = [...counts.values()].reduce((sum, item) => sum + item.count, BigInt(0));
    if (total === BigInt(0)) {
      unassigned.set(subscription.currency, (unassigned.get(subscription.currency) ?? BigInt(0)) + cost);
      return { subscriptionId: subscription.id, currency: subscription.currency, unassignedCents: subscription.monthlyCostCents, projects: [] };
    }
    const shares = [...counts.values()].map((item) => ({
      ...item, cents: cost * item.count / total, remainder: cost * item.count % total,
    }));
    shares.sort((a, b) => a.remainder === b.remainder
      ? (a.projectId < b.projectId ? -1 : a.projectId > b.projectId ? 1 : 0)
      : a.remainder > b.remainder ? -1 : 1);
    const remaining = safeNumber(cost - shares.reduce((sum, item) => sum + item.cents, BigInt(0)));
    for (let i = 0; i < remaining; i++) shares[i].cents++;
    for (const item of shares) {
      const projectKey = JSON.stringify([item.projectId, subscription.currency]);
      const clientKey = JSON.stringify([item.clientId, subscription.currency]);
      const existingProject = projects.get(projectKey);
      if (existingProject && existingProject.clientId !== item.clientId) throw new Error("Cliente de proyecto inconsistente.");
      projects.set(projectKey, { projectId: item.projectId, clientId: item.clientId, currency: subscription.currency, cents: (existingProject?.cents ?? BigInt(0)) + item.cents });
      clients.set(clientKey, { clientId: item.clientId, currency: subscription.currency, cents: (clients.get(clientKey)?.cents ?? BigInt(0)) + item.cents });
    }
    return {
      subscriptionId: subscription.id, currency: subscription.currency, unassignedCents: 0,
      projects: shares.map((item) => ({ projectId: item.projectId, clientId: item.clientId, cents: safeNumber(item.cents) })),
    };
  });
  return {
    allocations,
    projects: [...projects.values()].map((item) => ({ ...item, cents: safeNumber(item.cents) })),
    clients: [...clients.values()].map((item) => ({ ...item, cents: safeNumber(item.cents) })),
    unassigned: [...unassigned].map(([currency, cents]) => ({ currency, cents: safeNumber(cents) })),
  };
}
