import { db } from "@/lib/db";
import type { SubscriptionInput } from "./schema";

function dataForSubscription(input: SubscriptionInput) {
  return {
    provider: input.provider,
    plan: input.plan,
    monthlyCostCents: input.monthlyCost,
    currency: input.currency,
    startedAt: input.startedAt,
    renewalDate: input.renewalDate,
    endedAt: input.endedAt === "" ? null : input.endedAt,
  };
}

export function createSubscription(userId: string, input: SubscriptionInput) {
  return db.subscription.create({ data: { userId, ...dataForSubscription(input) } });
}

export async function updateSubscription(userId: string, id: string, input: SubscriptionInput) {
  const result = await db.subscription.updateMany({ where: { userId, id }, data: dataForSubscription(input) });
  return result.count === 1;
}
