import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientForm, DeleteClient } from "@/features/clients/client-form";
import { getClient } from "@/features/clients/queries";
import { requireUser } from "@/lib/auth";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await getClient(await requireUser(), id);
  if (!client) notFound();
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Cliente: {client.name}</h1>
      <ClientForm client={client} />
      <DeleteClient id={client.id} />
      <h2 className="mt-8 text-xl font-bold">Proyectos</h2>
      {client.projects.length === 0 ? <p className="mt-2">Sin proyectos.</p> : (
        <ul className="mt-2 space-y-2">
          {client.projects.map((project) => <li key={project.id}><Link className="underline" href={`/projects/${project.id}`}>{project.name}</Link></li>)}
        </ul>
      )}
    </main>
  );
}
