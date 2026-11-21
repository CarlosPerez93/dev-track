import { z } from "zod";

const money = z.string().trim().regex(/^\d{1,7}([.,]\d{1,2})?$/).transform((value) => {
  const [whole, fraction = ""] = value.replace(",", ".").split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
});

export const clientSchema = z.object({
  name: z.string().trim().min(1).max(100),
  contact: z.string().trim().max(254),
  hourlyRate: z.union([z.literal(""), money]),
  currency: z.enum(["", "EUR", "USD"]),
}).refine((value) => (value.hourlyRate === "") === (value.currency === ""), {
  message: "Indica tanto la tarifa como su moneda.",
});

export type ClientInput = z.output<typeof clientSchema>;
