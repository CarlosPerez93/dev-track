import { compare, hash } from "bcryptjs";
import { db } from "@/lib/db";
import { credentialsSchema, registrationSchema } from "./schema";

export async function registerUser(input: unknown) {
  const { name, email, password } = registrationSchema.parse(input);
  const passwordHash = await hash(password, 12);
  return db.user.create({
    data: {
      name,
      email,
      passwordHash,
      agents: {
        create: ["Claude Code", "Cursor", "GitHub Copilot", "Codex"].map(
          (agentName) => ({ name: agentName, isDefault: true }),
        ),
      },
    },
    select: { id: true },
  });
}

export async function authenticateUser(input: unknown) {
  const result = credentialsSchema.safeParse(input);
  if (!result.success) return null;
  const user = await db.user.findUnique({ where: { email: result.data.email } });
  if (!user || !(await compare(result.data.password, user.passwordHash))) return null;
  return { id: user.id, name: user.name, email: user.email };
}
