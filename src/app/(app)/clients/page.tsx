import Link from "next/link";
import { listClients } from "@/features/clients/queries";
import { requireUser } from "@/lib/auth";

export default async function ClientsPage() {
  const clients = await listClients(await requireUser());
  return (
    <main className="py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Clientes</h1>
        <Link className="underline" href="/clients/new">Añadir cliente</Link>
      </div>
      {clients.length === 0 ? <p className="mt-4">Todavía no tienes clientes.</p> : (
        <ul className="mt-6 space-y-3">
          {clients.map((client) => (
            <li key={client.id}>
              <Link className="underline" href={`/clients/${client.id}`}>{client.name}</Link>
              {" · "}{client._count.projects} proyectos
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
