import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().trim().min(1).max(100),
  clientId: z.string().min(1).max(100),
  status: z.enum(["active", "paused", "done"]),
  repoUrl: z.union([
    z.literal(""),
    z.string().trim().max(2048).url().regex(/^https?:\/\//i),
  ]),
  stack: z.string().trim().max(500).transform((value) =>
    value.split(",").map((item) => item.trim()).filter(Boolean),
  ),
});

export type ProjectInput = z.output<typeof projectSchema>;
