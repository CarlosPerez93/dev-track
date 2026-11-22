import { notFound } from "next/navigation";
import { AgentForm, DeleteAgent } from "@/features/agents/agent-form";
import { getAgent } from "@/features/agents/queries";
import { listSubscriptions } from "@/features/subscriptions/queries";
import { requireUser } from "@/lib/auth";

export default async function AgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await requireUser();
  const [agent, subscriptions] = await Promise.all([getAgent(userId, id), listSubscriptions(userId)]);
  if (!agent) notFound();
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Editar agente</h1>
      <AgentForm agent={agent} subscriptions={subscriptions} />
      <DeleteAgent id={agent.id} />
    </main>
  );
}
