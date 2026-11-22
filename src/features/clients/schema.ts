import { z } from "zod";
import { moneyInput } from "@/lib/validation";

export const clientSchema = z.object({
  name: z.string().trim().min(1).max(100),
  contact: z.string().trim().max(254),
  hourlyRate: z.union([z.literal(""), moneyInput]),
  currency: z.enum(["", "EUR", "USD"]),
}).refine((value) => (value.hourlyRate === "") === (value.currency === ""), {
  message: "Indica tanto la tarifa como su moneda.",
});

export type ClientInput = z.output<typeof clientSchema>;
