import { db } from "@/lib/db";
import type { ProjectInput } from "./schema";

function dataForProject(input: ProjectInput) {
  return {
    name: input.name,
    clientId: input.clientId,
    status: input.status,
    repoUrl: input.repoUrl || null,
    stack: input.stack,
  };
}

export function createProject(userId: string, input: ProjectInput) {
  return db.project.create({ data: { userId, ...dataForProject(input) } });
}

export async function updateProject(userId: string, id: string, input: ProjectInput) {
  const result = await db.project.updateMany({ where: { id, userId }, data: dataForProject(input) });
  return result.count === 1;
}

export async function deleteProject(userId: string, id: string) {
  const result = await db.project.deleteMany({ where: { id, userId } });
  return result.count === 1;
}
