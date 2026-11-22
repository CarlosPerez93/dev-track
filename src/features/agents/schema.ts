import { z } from "zod";

export const agentSchema = z.object({
  name: z.string().trim().min(1).max(100),
  subscriptionId: z.string().max(100),
});

export type AgentInput = z.output<typeof agentSchema>;
