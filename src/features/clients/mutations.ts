import { db } from "@/lib/db";
import type { ClientInput } from "./schema";

function dataForClient(input: ClientInput) {
  return {
    name: input.name,
    contact: input.contact || null,
    hourlyRateCents: input.hourlyRate === "" ? null : input.hourlyRate,
    currency: input.currency || null,
  };
}

export function createClient(userId: string, input: ClientInput) {
  return db.client.create({ data: { userId, ...dataForClient(input) } });
}

export async function updateClient(userId: string, id: string, input: ClientInput) {
  const result = await db.client.updateMany({ where: { id, userId }, data: dataForClient(input) });
  return result.count === 1;
}

export async function deleteClient(userId: string, id: string) {
  const result = await db.client.deleteMany({ where: { id, userId } });
  return result.count === 1;
}
