"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth";
import { projectSchema } from "./schema";
import { createProject, deleteProject, updateProject } from "./mutations";

export type FormState = { error?: string };

export async function saveProject(_state: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUser();
  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    clientId: formData.get("clientId"),
    status: formData.get("status"),
    repoUrl: formData.get("repoUrl"),
    stack: formData.get("stack"),
  });
  if (!parsed.success) return { error: "Comprueba los datos del proyecto y la URL del repositorio." };
  const id = formData.get("id");
  try {
    if (typeof id === "string" && id) {
      if (!(await updateProject(userId, id, parsed.data))) return { error: "Proyecto no encontrado." };
    } else {
      await createProject(userId, parsed.data);
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { error: "El cliente seleccionado no está disponible." };
    }
    throw error;
  }
  revalidatePath("/projects");
  revalidatePath("/clients");
  redirect("/projects");
}

export async function removeProject(_state: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUser();
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { error: "Proyecto no válido." };
  try {
    if (!(await deleteProject(userId, id))) return { error: "Proyecto no encontrado." };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { error: "No se puede eliminar un proyecto que tiene contribuciones." };
    }
    throw error;
  }
  revalidatePath("/projects");
  revalidatePath("/clients");
  redirect("/projects");
}
