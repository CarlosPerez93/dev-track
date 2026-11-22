import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { listProjects } from "@/features/projects/queries";
import { listAgents } from "@/features/agents/queries";
import { getContribution } from "@/features/contributions/queries";
import { ContributionForm, DeleteContribution } from "@/features/contributions/contribution-form";

export default async function ContributionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await requireUser();
  const [contribution, projects, agents] = await Promise.all([
    getContribution(userId, id), listProjects(userId), listAgents(userId),
  ]);
  if (!contribution) notFound();
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Editar contribución</h1>
      <ContributionForm contribution={contribution} projects={projects} agents={agents} today={new Date().toISOString().slice(0, 10)} />
      <DeleteContribution id={id} />
    </main>
  );
}
