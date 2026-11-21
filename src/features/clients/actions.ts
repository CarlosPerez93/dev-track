"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth";
import { clientSchema } from "./schema";
import { createClient, deleteClient, updateClient } from "./mutations";

export type FormState = { error?: string };

export async function saveClient(_state: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUser();
  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    contact: formData.get("contact"),
    hourlyRate: formData.get("hourlyRate"),
    currency: formData.get("currency"),
  });
  if (!parsed.success) return { error: "Comprueba el nombre, el contacto y la tarifa con su moneda." };
  const id = formData.get("id");
  if (typeof id === "string" && id) {
    if (!(await updateClient(userId, id, parsed.data))) return { error: "Cliente no encontrado." };
  } else {
    await createClient(userId, parsed.data);
  }
  revalidatePath("/clients");
  revalidatePath("/projects");
  redirect("/clients");
}

export async function removeClient(_state: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUser();
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { error: "Cliente no válido." };
  try {
    if (!(await deleteClient(userId, id))) return { error: "Cliente no encontrado." };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { error: "No se puede eliminar un cliente que tiene proyectos." };
    }
    throw error;
  }
  revalidatePath("/clients");
  redirect("/clients");
}
