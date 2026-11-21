import { db } from "@/lib/db";

export function listProjects(userId: string) {
  return db.project.findMany({
    where: { userId },
    include: { client: { select: { name: true } } },
    orderBy: { name: "asc" },
  });
}

export function getProject(userId: string, id: string) {
  return db.project.findFirst({
    where: { id, userId },
    include: { _count: { select: { contributions: true } } },
  });
}
