import { ClientForm } from "@/features/clients/client-form";

export default function NewClientPage() {
  return (
    <main className="py-8">
      <h1 className="mb-6 text-3xl font-bold">Nuevo cliente</h1>
      <ClientForm />
    </main>
  );
}
