"use client";

import { useActionState } from "react";
import { removeClient, saveClient } from "./actions";

type ClientValues = {
  id: string;
  name: string;
  contact: string | null;
  hourlyRateCents: number | null;
  currency: string | null;
};

export function ClientForm({ client }: { client?: ClientValues }) {
  const [state, action, pending] = useActionState(saveClient, {});
  return (
    <form action={action} className="flex max-w-lg flex-col gap-4">
      {client && <input type="hidden" name="id" value={client.id} />}
      <label className="flex flex-col gap-1">Nombre
        <input className="rounded border p-2" name="name" defaultValue={client?.name} required maxLength={100} />
      </label>
      <label className="flex flex-col gap-1">Contacto
        <input className="rounded border p-2" name="contact" defaultValue={client?.contact ?? ""} maxLength={254} />
      </label>
      <label className="flex flex-col gap-1">Tarifa por hora (opcional)
        <input className="rounded border p-2" name="hourlyRate" inputMode="decimal" defaultValue={client?.hourlyRateCents == null ? "" : (client.hourlyRateCents / 100).toFixed(2)} />
      </label>
      <label className="flex flex-col gap-1">Moneda
        <select className="rounded border p-2" name="currency" defaultValue={client?.currency ?? ""}>
          <option value="">Sin moneda</option><option value="EUR">EUR</option><option value="USD">USD</option>
        </select>
      </label>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
      <button className="rounded bg-slate-900 p-2 text-white disabled:opacity-50" disabled={pending}>Guardar cliente</button>
    </form>
  );
}

export function DeleteClient({ id }: { id: string }) {
  const [state, action, pending] = useActionState(removeClient, {});
  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="id" value={id} />
      <button className="underline" disabled={pending}>Eliminar cliente</button>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
    </form>
  );
}
