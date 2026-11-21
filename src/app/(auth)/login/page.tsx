import Link from "next/link";
import { AuthForm } from "@/features/auth/auth-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-5 px-6">
      <h1 className="text-3xl font-bold">Iniciar sesión</h1>
      {registered === "1" && <p>Cuenta creada. Ya puedes iniciar sesión.</p>}
      <AuthForm mode="login" />
      <Link href="/register" className="underline">Crear una cuenta</Link>
    </main>
  );
}
