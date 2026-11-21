import type { ReactNode } from "react";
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
      {children}
    </div>
  );
}
