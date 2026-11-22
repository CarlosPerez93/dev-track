import Link from "next/link";
import { listAgents } from "@/features/agents/queries";
import { requireUser } from "@/lib/auth";

export default async function AgentsPage() {
  const agents = await listAgents(await requireUser());
  return (
    <main className="py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Agentes</h1>
        <Link className="underline" href="/agents/new">Añadir agente</Link>
      </div>
      {agents.length === 0 ? <p className="mt-4">Todavía no tienes agentes.</p> : (
        <ul className="mt-6 space-y-3">
          {agents.map((agent) => (
            <li key={agent.id}>
              <Link className="underline" href={`/agents/${agent.id}`}>{agent.name}</Link>
              {" · "}{agent.subscription ? `${agent.subscription.provider} · ${agent.subscription.plan}` : "Sin suscripción"}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
