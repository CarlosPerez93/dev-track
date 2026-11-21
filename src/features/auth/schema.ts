import { z } from "zod";

const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(8).refine(
  (value) => new TextEncoder().encode(value).length <= 72,
  "La contraseña no puede superar 72 bytes.",
);

export const credentialsSchema = z.object({ email, password });
export const registrationSchema = credentialsSchema.extend({
  name: z.string().trim().min(1).max(100),
});
