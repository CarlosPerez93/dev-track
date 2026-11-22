"use client";

import { useActionState } from "react";
import { removeContribution, saveContribution } from "./actions";
import { taskLabels, taskTypes } from "./schema";

type ContributionValues = {
  id: string; projectId: string; agentId: string; model: string; taskType: string;
  description: string; minutesSaved: number | null; commitUrl: string | null; date: Date;
};
type Option = { id: string; name: string };

export function ContributionForm({ contribution, projects, agents, today, lastProject, lastAgent }: {
  contribution?: ContributionValues; projects: Option[]; agents: Option[];
  today: string; lastProject?: string; lastAgent?: string;
}) {
  const [state, action, pending] = useActionState(saveContribution, {});
  return (
    <form action={action} className="flex max-w-lg flex-col gap-4">
      {contribution && <input type="hidden" name="id" value={contribution.id} />}
      <label className="flex flex-col gap-1">Proyecto
        <select className="rounded border p-2" name="projectId" required defaultValue={contribution?.projectId ?? lastProject ?? ""}>
          <option value="">Selecciona un proyecto</option>
          {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1">Agente
        <select className="rounded border p-2" name="agentId" required defaultValue={contribution?.agentId ?? lastAgent ?? ""}>
          <option value="">Selecciona un agente</option>
          {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1">Modelo
        <input className="rounded border p-2" name="model" defaultValue={contribution?.model} required maxLength={100} />
      </label>
      <label className="flex flex-col gap-1">Tipo de tarea
        <select className="rounded border p-2" name="taskType" defaultValue={contribution?.taskType ?? "feature"}>
          {taskTypes.map((type) => <option key={type} value={type}>{taskLabels[type]}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1">Descripción
        <textarea className="rounded border p-2" name="description" defaultValue={contribution?.description} required maxLength={2000} />
      </label>
      <label className="flex flex-col gap-1">Minutos ahorrados (opcional)
        <input className="rounded border p-2" name="minutesSaved" type="number" min="0" max="999999" step="1" defaultValue={contribution?.minutesSaved ?? ""} />
      </label>
      <label className="flex flex-col gap-1">Enlace al commit o PR (opcional)
        <input className="rounded border p-2" name="commitUrl" type="url" maxLength={2048} defaultValue={contribution?.commitUrl ?? ""} />
      </label>
      <label className="flex flex-col gap-1">Fecha
        <input className="rounded border p-2" name="date" type="date" required defaultValue={contribution?.date.toISOString().slice(0, 10) ?? today} />
      </label>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
      <button className="rounded bg-slate-900 p-2 text-white disabled:opacity-50" disabled={pending}>Guardar contribución</button>
    </form>
  );
}

export function DeleteContribution({ id }: { id: string }) {
  const [state, action, pending] = useActionState(removeContribution, {});
  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="id" value={id} />
      <button className="underline" disabled={pending}>Eliminar contribución</button>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
    </form>
  );
}
