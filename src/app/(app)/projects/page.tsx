import Link from "next/link";
import { listProjects } from "@/features/projects/queries";
import { requireUser } from "@/lib/auth";

const statusNames: Record<string, string> = { active: "Activo", paused: "Pausado", done: "Terminado" };

export default async function ProjectsPage() {
  const projects = await listProjects(await requireUser());
  return (
    <main className="py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Proyectos</h1>
        <Link className="underline" href="/projects/new">Añadir proyecto</Link>
      </div>
      {projects.length === 0 ? <p className="mt-4">Todavía no tienes proyectos.</p> : (
        <ul className="mt-6 space-y-3">
          {projects.map((project) => (
            <li key={project.id}>
              <Link className="underline" href={`/projects/${project.id}`}>{project.name}</Link>
              {" · "}{project.client.name}{" · "}{statusNames[project.status] ?? project.status}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
