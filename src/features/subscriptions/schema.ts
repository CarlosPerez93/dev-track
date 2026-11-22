import { z } from "zod";
import { dateInput, moneyInput } from "@/lib/validation";

export const subscriptionSchema = z.object({
  provider: z.string().trim().min(1).max(100),
  plan: z.string().trim().min(1).max(100),
  monthlyCost: moneyInput,
  currency: z.enum(["EUR", "USD"]),
  startedAt: dateInput,
  renewalDate: dateInput,
  endedAt: z.union([z.literal(""), dateInput]),
}).refine((value) => value.endedAt === "" || value.endedAt >= value.startedAt, {
  message: "La fecha de fin no puede ser anterior a la de inicio.",
});

export type SubscriptionInput = z.output<typeof subscriptionSchema>;
