import Link from "next/link";
import { listClients } from "@/features/clients/queries";
import { ProjectForm } from "@/features/projects/project-form";
import { requireUser } from "@/lib/auth";

export default async function NewProjectPage() {
  const clients = await listClients(await requireUser());
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Nuevo proyecto</h1>
      {clients.length ? <ProjectForm clients={clients} /> : (
        <p>Primero debes <Link className="underline" href="/clients/new">crear un cliente</Link>.</p>
      )}
    </main>
  );
}
