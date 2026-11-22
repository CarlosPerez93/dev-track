import { z } from "zod";

export const moneyInput = z.string().trim().regex(/^\d{1,7}([.,]\d{1,2})?$/).transform((value) => {
  const [whole, fraction = ""] = value.replace(",", ".").split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
});

export const dateInput = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}).transform((value) => new Date(`${value}T00:00:00.000Z`));
