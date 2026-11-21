import { db } from "@/lib/db";

export function listClients(userId: string) {
  return db.client.findMany({
    where: { userId },
    include: { _count: { select: { projects: true } } },
    orderBy: { name: "asc" },
  });
}

export function getClient(userId: string, id: string) {
  return db.client.findFirst({
    where: { id, userId },
    include: { projects: { orderBy: { name: "asc" } } },
  });
}
