import Link from "next/link";
import { AuthForm } from "@/features/auth/auth-form";

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-5 px-6">
      <h1 className="text-3xl font-bold">Crear cuenta</h1>
      <AuthForm mode="register" />
      <Link href="/login" className="underline">Ya tengo una cuenta</Link>
    </main>
  );
}
