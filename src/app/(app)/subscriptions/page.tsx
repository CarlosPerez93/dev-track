import Link from "next/link";
import { listSubscriptions } from "@/features/subscriptions/queries";
import { requireUser } from "@/lib/auth";

export default async function SubscriptionsPage() {
  const subscriptions = await listSubscriptions(await requireUser());
  return (
    <main className="py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Suscripciones</h1>
        <Link className="underline" href="/subscriptions/new">Añadir suscripción</Link>
      </div>
      {subscriptions.length === 0 ? <p className="mt-4">Todavía no tienes suscripciones.</p> : (
        <ul className="mt-6 space-y-3">
          {subscriptions.map((subscription) => (
            <li key={subscription.id}>
              <Link className="underline" href={`/subscriptions/${subscription.id}`}>{subscription.provider} · {subscription.plan}</Link>
              {" · "}{new Intl.NumberFormat("es", { style: "currency", currency: subscription.currency }).format(subscription.monthlyCostCents / 100)}
              {" · "}{subscription.endedAt ? `Fin: ${subscription.endedAt.toISOString().slice(0, 10)}` : `Renovación: ${subscription.renewalDate.toISOString().slice(0, 10)}`}
              {" · "}{subscription.agents.map((agent) => agent.name).join(", ") || "Sin agentes"}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
