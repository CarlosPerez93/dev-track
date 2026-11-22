import Link from "next/link";
import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth";
import { listProjects } from "@/features/projects/queries";
import { listAgents } from "@/features/agents/queries";
import { ContributionForm } from "@/features/contributions/contribution-form";
import { preferenceCookieNames } from "@/features/contributions/preferences";

export default async function NewContributionPage() {
  const userId = await requireUser();
  const [projects, agents, store] = await Promise.all([listProjects(userId), listAgents(userId), cookies()]);
  const names = preferenceCookieNames(userId);
  const projectId = store.get(names.project)?.value;
  const agentId = store.get(names.agent)?.value;
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Registrar trabajo</h1>
      {!projects.length ? <p>Primero debes <Link className="underline" href="/projects/new">crear un proyecto</Link>.</p>
        : !agents.length ? <p>Primero debes <Link className="underline" href="/agents/new">crear un agente</Link>.</p>
          : <ContributionForm projects={projects} agents={agents} today={new Date().toISOString().slice(0, 10)}
            lastProject={projects.some((p) => p.id === projectId) ? projectId : undefined}
            lastAgent={agents.some((a) => a.id === agentId) ? agentId : undefined} />}
    </main>
  );
}
