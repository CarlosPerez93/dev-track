import { AgentForm } from "@/features/agents/agent-form";
import { listSubscriptions } from "@/features/subscriptions/queries";
import { requireUser } from "@/lib/auth";

export default async function NewAgentPage() {
  const subscriptions = await listSubscriptions(await requireUser());
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Nuevo agente</h1>
      <AgentForm subscriptions={subscriptions} />
    </main>
  );
}
