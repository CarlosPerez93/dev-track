"use client";

import { useActionState } from "react";
import { removeAgent, saveAgent } from "./actions";

type AgentValues = { id: string; name: string; subscriptionId: string | null };
type SubscriptionOption = { id: string; provider: string; plan: string };

export function AgentForm({ agent, subscriptions }: { agent?: AgentValues; subscriptions: SubscriptionOption[] }) {
  const [state, action, pending] = useActionState(saveAgent, {});
  return (
    <form action={action} className="flex max-w-lg flex-col gap-4">
      {agent && <input type="hidden" name="id" value={agent.id} />}
      <label className="flex flex-col gap-1">Nombre
        <input className="rounded border p-2" name="name" defaultValue={agent?.name} required maxLength={100} />
      </label>
      <label className="flex flex-col gap-1">Suscripción (opcional)
        <select className="rounded border p-2" name="subscriptionId" defaultValue={agent?.subscriptionId ?? ""}>
          <option value="">Sin suscripción</option>
          {subscriptions.map((subscription) => <option key={subscription.id} value={subscription.id}>{subscription.provider} · {subscription.plan}</option>)}
        </select>
      </label>
      <p>Cambiar la suscripción modifica también los cálculos de meses anteriores.</p>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
      <button className="rounded bg-slate-900 p-2 text-white disabled:opacity-50" disabled={pending}>Guardar agente</button>
    </form>
  );
}

export function DeleteAgent({ id }: { id: string }) {
  const [state, action, pending] = useActionState(removeAgent, {});
  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="id" value={id} />
      <button className="underline" disabled={pending}>Eliminar agente</button>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
    </form>
  );
}
