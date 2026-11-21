"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { signIn, signOut } from "@/lib/auth";
import { registrationSchema } from "./schema";
import { registerUser } from "./users";

export type AuthFormState = { error?: string };

export async function register(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registrationSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Comprueba el nombre, el correo y la contraseña (mínimo 8 caracteres y máximo 72 bytes)." };
  }
  try {
    await registerUser(parsed.data);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Ya existe una cuenta con ese correo." };
    }
    throw error;
  }
  redirect("/login?registered=1");
}

export async function login(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError && error.type === "CredentialsSignin") {
      return { error: "Correo o contraseña incorrectos." };
    }
    throw error;
  }
  return {};
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}
