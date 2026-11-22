import { db } from "@/lib/db";
import type { ContributionInput } from "./schema";

function dataForContribution(input: ContributionInput) {
  return {
    ...input,
    minutesSaved: input.minutesSaved === "" ? null : input.minutesSaved,
    commitUrl: input.commitUrl || null,
  };
}

export function createContribution(userId: string, input: ContributionInput) {
  return db.contribution.create({ data: { userId, ...dataForContribution(input) } });
}

export async function updateContribution(userId: string, id: string, input: ContributionInput) {
  const result = await db.contribution.updateMany({ where: { userId, id }, data: dataForContribution(input) });
  return result.count === 1;
}

export async function deleteContribution(userId: string, id: string) {
  const result = await db.contribution.deleteMany({ where: { userId, id } });
  return result.count === 1;
}
