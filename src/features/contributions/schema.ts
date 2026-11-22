import { z } from "zod";
import { dateInput } from "@/lib/validation";

export const taskTypes = ["feature", "bugfix", "refactor", "tests", "docs"] as const;
export const taskLabels: Record<(typeof taskTypes)[number], string> = {
  feature: "Funcionalidad", bugfix: "Corrección", refactor: "Refactorización",
  tests: "Pruebas", docs: "Documentación",
};

export const contributionSchema = z.object({
  projectId: z.string().min(1).max(100),
  agentId: z.string().min(1).max(100),
  model: z.string().trim().min(1).max(100),
  taskType: z.enum(taskTypes),
  description: z.string().trim().min(1).max(2000),
  minutesSaved: z.union([
    z.literal(""),
    z.string().regex(/^\d{1,6}$/).transform(Number),
  ]),
  commitUrl: z.union([z.literal(""), z.string().trim().max(2048).url().regex(/^https?:\/\//i)]),
  date: dateInput,
});

export const filterSchema = z.object({
  projectId: z.string().max(100).optional(),
  agentId: z.string().max(100).optional(),
  taskType: z.union([z.literal(""), z.enum(taskTypes)]).optional(),
  from: z.union([z.literal(""), dateInput]).optional(),
  to: z.union([z.literal(""), dateInput]).optional(),
}).refine((value) => !value.from || !value.to || value.from <= value.to);

export type ContributionInput = z.output<typeof contributionSchema>;
export type ContributionFilter = z.output<typeof filterSchema>;
