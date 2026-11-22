import { db } from "@/lib/db";
import type { AgentInput } from "./schema";

function dataForAgent(input: AgentInput) {
  return { name: input.name, subscriptionId: input.subscriptionId || null };
}

export function createAgent(userId: string, input: AgentInput) {
  return db.agent.create({ data: { userId, ...dataForAgent(input) } });
}

export async function updateAgent(userId: string, id: string, input: AgentInput) {
  const result = await db.agent.updateMany({ where: { userId, id }, data: dataForAgent(input) });
  return result.count === 1;
}

export async function deleteAgent(userId: string, id: string) {
  const result = await db.agent.deleteMany({ where: { userId, id } });
  return result.count === 1;
}
