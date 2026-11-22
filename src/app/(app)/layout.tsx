import type { ReactNode } from "react";
import Link from "next/link";
import { logout } from "@/features/auth/actions";
import { requireUser } from "@/lib/auth";

export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireUser();
  return (
    <div className="mx-auto max-w-5xl px-6">
      <header className="flex items-center justify-between border-b py-4">
        <span className="text-xl font-bold">DevTrack</span>
        <form action={logout}>
          <button className="underline">Cerrar sesión</button>
        </form>
      </header>
      <nav aria-label="Navegación principal" className="flex flex-wrap gap-4 border-b py-3">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/contributions">Contribuciones</Link>
        <Link href="/clients">Clientes</Link>
        <Link href="/projects">Proyectos</Link>
        <Link href="/subscriptions">Suscripciones</Link>
        <Link href="/agents">Agentes</Link>
      </nav>
      {children}
    </div>
  );
}
