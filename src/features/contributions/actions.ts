"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth";
import { contributionSchema } from "./schema";
import { createContribution, updateContribution, deleteContribution } from "./mutations";
import { preferenceCookieNames } from "./preferences";

type FormState = { error?: string };

export async function saveContribution(_state: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUser();
  const parsed = contributionSchema.safeParse({
    projectId: formData.get("projectId"),
    agentId: formData.get("agentId"),
    model: formData.get("model"),
    taskType: formData.get("taskType"),
    description: formData.get("description"),
    minutesSaved: formData.get("minutesSaved"),
    commitUrl: formData.get("commitUrl"),
    date: formData.get("date"),
  });
  if (!parsed.success) return { error: "Comprueba los datos, la fecha, los minutos y el enlace." };
  const id = formData.get("id");
  try {
    if (typeof id === "string" && id) {
      if (!(await updateContribution(userId, id, parsed.data))) return { error: "Contribución no encontrada." };
    } else {
      await createContribution(userId, parsed.data);
      const store = await cookies();
      const names = preferenceCookieNames(userId);
      const options = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 };
      store.set(names.project, parsed.data.projectId, options);
      store.set(names.agent, parsed.data.agentId, options);
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { error: "El proyecto o agente seleccionado no está disponible." };
    }
    throw error;
  }
  revalidatePath("/contributions");
  revalidatePath("/projects");
  redirect("/contributions");
}

export async function removeContribution(_state: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUser();
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { error: "Contribución no válida." };
  if (!(await deleteContribution(userId, id))) return { error: "Contribución no encontrada." };
  revalidatePath("/contributions");
  revalidatePath("/projects");
  redirect("/contributions");
}
