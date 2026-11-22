"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth";
import { agentSchema } from "./schema";
import { createAgent, deleteAgent, updateAgent } from "./mutations";

export async function saveAgent(_state: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const userId = await requireUser();
  const parsed = agentSchema.safeParse({
    name: formData.get("name"),
    subscriptionId: formData.get("subscriptionId"),
  });
  if (!parsed.success) return { error: "Comprueba el nombre y la suscripción del agente." };
  const id = formData.get("id");
  try {
    if (typeof id === "string" && id) {
      if (!(await updateAgent(userId, id, parsed.data))) return { error: "Agente no encontrado." };
    } else {
      await createAgent(userId, parsed.data);
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { error: "La suscripción seleccionada no está disponible." };
    }
    throw error;
  }
  revalidatePath("/agents");
  revalidatePath("/subscriptions");
  redirect("/agents");
}

export async function removeAgent(_state: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const userId = await requireUser();
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { error: "Agente no válido." };
  try {
    if (!(await deleteAgent(userId, id))) return { error: "Agente no encontrado." };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { error: "No se puede eliminar un agente que tiene contribuciones." };
    }
    throw error;
  }
  revalidatePath("/agents");
  revalidatePath("/subscriptions");
  redirect("/agents");
}
