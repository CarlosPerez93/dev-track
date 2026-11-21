"use client";

import { useActionState } from "react";
import { login, register } from "./actions";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [state, action, pending] = useActionState(
    mode === "login" ? login : register,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-4">
      {mode === "register" && (
        <label className="flex flex-col gap-1">
          Nombre
          <input className="rounded border p-2" name="name" autoComplete="name" required maxLength={100} />
        </label>
      )}
      <label className="flex flex-col gap-1">
        Correo electrónico
        <input className="rounded border p-2" name="email" type="email" autoComplete="email" required maxLength={254} />
      </label>
      <label className="flex flex-col gap-1">
        Contraseña
        <input className="rounded border p-2" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} />
      </label>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
      <button className="rounded bg-slate-900 p-2 text-white disabled:opacity-50" disabled={pending}>
        {pending ? "Procesando…" : mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
      </button>
    </form>
  );
}
