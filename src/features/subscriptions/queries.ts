import { db } from "@/lib/db";

export function listSubscriptions(userId: string) {
  return db.subscription.findMany({
    where: { userId },
    include: { agents: { select: { id: true, name: true }, orderBy: { name: "asc" } } },
    orderBy: [{ provider: "asc" }, { plan: "asc" }],
  });
}

export function getSubscription(userId: string, id: string) {
  return db.subscription.findFirst({ where: { userId, id } });
}
