import { createHash } from "node:crypto";

export function preferenceCookieNames(userId: string) {
  const key = createHash("sha256").update(userId).digest("hex").slice(0, 24);
  return { project: `dt_project_${key}`, agent: `dt_agent_${key}` };
}
