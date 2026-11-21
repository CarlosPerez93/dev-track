import { notFound } from "next/navigation";
import { listClients } from "@/features/clients/queries";
import { DeleteProject, ProjectForm } from "@/features/projects/project-form";
import { getProject } from "@/features/projects/queries";
import { requireUser } from "@/lib/auth";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await requireUser();
  const [project, clients] = await Promise.all([getProject(userId, id), listClients(userId)]);
  if (!project) notFound();
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Proyecto: {project.name}</h1>
      <ProjectForm project={project} clients={clients} />
      <DeleteProject id={project.id} />
      <p className="mt-6">Contribuciones registradas: {project._count.contributions}</p>
    </main>
  );
}
