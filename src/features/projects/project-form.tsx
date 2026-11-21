"use client";

import { useActionState } from "react";
import { removeProject, saveProject } from "./actions";

type ProjectValues = {
  id: string;
  name: string;
  clientId: string;
  status: string;
  repoUrl: string | null;
  stack: string[];
};

export function ProjectForm({ project, clients }: { project?: ProjectValues; clients: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(saveProject, {});
  return (
    <form action={action} className="flex max-w-lg flex-col gap-4">
      {project && <input type="hidden" name="id" value={project.id} />}
      <label className="flex flex-col gap-1">Nombre
        <input className="rounded border p-2" name="name" defaultValue={project?.name} required maxLength={100} />
      </label>
      <label className="flex flex-col gap-1">Cliente
        <select className="rounded border p-2" name="clientId" defaultValue={project?.clientId ?? ""} required>
          <option value="">Selecciona un cliente</option>
          {clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1">Estado
        <select className="rounded border p-2" name="status" defaultValue={project?.status ?? "active"}>
          <option value="active">Activo</option><option value="paused">Pausado</option><option value="done">Terminado</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">URL del repositorio (opcional)
        <input className="rounded border p-2" type="url" name="repoUrl" defaultValue={project?.repoUrl ?? ""} maxLength={2048} />
      </label>
      <label className="flex flex-col gap-1">Stack (separado por comas)
        <input className="rounded border p-2" name="stack" defaultValue={project?.stack.join(", ") ?? ""} maxLength={500} />
      </label>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
      <button className="rounded bg-slate-900 p-2 text-white disabled:opacity-50" disabled={pending}>Guardar proyecto</button>
    </form>
  );
}

export function DeleteProject({ id }: { id: string }) {
  const [state, action, pending] = useActionState(removeProject, {});
  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="id" value={id} />
      <button className="underline" disabled={pending}>Eliminar proyecto</button>
      {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
    </form>
  );
}
