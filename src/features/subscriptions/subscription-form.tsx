"use client";

import { useActionState } from "react";
import { saveSubscription } from "./actions";

type SubscriptionValues = {
  id: string;
  provider: string;
  plan: string;
  monthlyCostCents: number;
  currency: string;
  startedAt: Date;
  renewalDate: Date;
  endedAt: Date | null;
};

const dateValue = (date: Date | null | undefined) => date ? date.toISOString().slice(0, 10) : "";

export function SubscriptionForm({ subscription }: { subscription?: SubscriptionValues }) {
  const [state, action, pending] = useActionState(saveSubscription, {});
  return (
    <form action={action} className="flex max-w-lg flex-col gap-4">
      {subscription && <input type="hidden" name="id" value={subscription.id} />}
      <label className="flex flex-col gap-1">Proveedor
        <input className="rounded border p-2" name="provider" defaultValue={subscription?.provider} required maxLength={100} />
      </label>
      <label className="flex flex-col gap-1">Plan
        <input className="rounded border p-2" name="plan" defaultValue={subscription?.plan} required maxLength={100} />
      </label>
      <label className="flex flex-col gap-1">Costo mensual
        <input className="rounded border p-2" name="monthlyCost" inputMode="decimal" defaultValue={subscription ? (subscription.monthlyCostCents / 100).toFixed(2) : ""} required />
      </label>
      <label className="flex flex-col gap-1">Moneda
        <select className="rounded border p-2" name="currency" defaultValue={subscription?.currency ?? "USD"}>
          <option value="EUR">EUR</option><option value="USD">USD</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">Inicio
        <input className="rounded border p-2" type="date" name="startedAt" defaultValue={dateValue(subscription?.startedAt)} required />
      </label>
      <label className="flex flex-col gap-1">Próxima renovación
        <input className="rounded border p-2" type="date" name="renewalDate" defaultValue={dateValue(subscription?.renewalDate)} required />
      </label>
      <label className="flex flex-col gap-1">Fecha de fin (opcional)
        <input className="rounded border p-2" type="date" name="endedAt" defaultValue={dateValue(subscription?.endedAt)} />
      </label>
      <p>Los cambios de costo o vigencia modifican también los cálculos de meses anteriores.</p>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
      <button className="rounded bg-slate-900 p-2 text-white disabled:opacity-50" disabled={pending}>Guardar suscripción</button>
    </form>
  );
}
