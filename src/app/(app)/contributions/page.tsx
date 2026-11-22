import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listProjects } from "@/features/projects/queries";
import { listAgents } from "@/features/agents/queries";
import { listContributions } from "@/features/contributions/queries";
import { filterSchema, taskLabels, taskTypes } from "@/features/contributions/schema";

export default async function ContributionsPage({ searchParams }: {
  searchParams: Promise<{ projectId?: string; agentId?: string; taskType?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const parsed = filterSchema.safeParse(params);
  const userId = await requireUser();
  const [projects, agents, contributions] = await Promise.all([
    listProjects(userId), listAgents(userId),
    parsed.success ? listContributions(userId, parsed.data) : Promise.resolve([]),
  ]);
  return (
    <main className="py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Contribuciones</h1>
        <Link className="underline" href="/contributions/new">Registrar trabajo</Link>
      </div>
      <form className="mt-6 flex flex-wrap items-end gap-3">
        <label className="flex flex-col">Proyecto<select className="rounded border p-2" name="projectId" defaultValue={params.projectId ?? ""}>
          <option value="">Todos</option>{projects.map((p) => <option value={p.id} key={p.id}>{p.name}</option>)}
        </select></label>
        <label className="flex flex-col">Agente<select className="rounded border p-2" name="agentId" defaultValue={params.agentId ?? ""}>
          <option value="">Todos</option>{agents.map((a) => <option value={a.id} key={a.id}>{a.name}</option>)}
        </select></label>
        <label className="flex flex-col">Tipo<select className="rounded border p-2" name="taskType" defaultValue={params.taskType ?? ""}>
          <option value="">Todos</option>{taskTypes.map((type) => <option value={type} key={type}>{taskLabels[type]}</option>)}
        </select></label>
        <label className="flex flex-col">Desde<input className="rounded border p-2" type="date" name="from" defaultValue={params.from ?? ""} /></label>
        <label className="flex flex-col">Hasta<input className="rounded border p-2" type="date" name="to" defaultValue={params.to ?? ""} /></label>
        <button className="rounded border p-2">Filtrar</button>
        <Link className="underline" href="/contributions">Limpiar</Link>
      </form>
      {!parsed.success ? <p role="alert" className="mt-4 text-red-700">Los filtros o el intervalo de fechas no son válidos.</p> :
        contributions.length === 0 ? <p className="mt-6">No hay contribuciones para estos filtros.</p> : (
          <ul className="mt-6 space-y-3">
            {contributions.map((item) => (
              <li key={item.id}>
                <Link className="underline" href={`/contributions/${item.id}`}>{item.description}</Link>
                {" · "}{item.date.toISOString().slice(0, 10)}{" · "}{item.project.name}{" · "}{item.agent.name}{" · "}{taskLabels[item.taskType as keyof typeof taskLabels] ?? item.taskType}
              </li>
            ))}
          </ul>
        )}
    </main>
  );
}
