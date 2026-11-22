import { requireUser } from "@/lib/auth";
import { isValidMonth } from "@/lib/costing";
import { getDashboard } from "@/features/dashboard/queries";
import { UsageChart } from "@/features/dashboard/usage-chart";
import Link from "next/link";

function money(cents: number, currency: string) {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency }).format(cents / 100);
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ month?: string | string[] }> }) {
  const userId = await requireUser();
  const { month: input } = await searchParams;
  const month = typeof input === "string" ? input : input === undefined ? new Date().toISOString().slice(0, 7) : "";
  const valid = isValidMonth(month);
  const dashboard = valid ? await getDashboard(userId, month) : null;
  return (
    <main className="space-y-6 py-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <form className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col">Mes (UTC)
          <input className="rounded border p-2" type="month" name="month" defaultValue={month} required />
        </label>
        <button className="rounded border p-2">Consultar</button>
      </form>
      {!dashboard ? <p role="alert" className="text-red-700">Selecciona un mes válido.</p> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <p className="rounded border p-4">Contribuciones: <strong>{dashboard.contributions}</strong></p>
            <p className="rounded border p-4">Minutos ahorrados: <strong>{dashboard.minutes}</strong></p>
          </div>
          <p>Los costos son estimaciones repartidas por número de contribuciones. Cambiar precios, vigencias o vínculos recalcula el histórico.</p>
          {dashboard.contributions === 0 && (
            <p>
              Para comenzar, <Link className="underline" href="/clients/new">crea un cliente</Link> y{" "}
              <Link className="underline" href="/projects/new">un proyecto</Link>; después{" "}
              <Link className="underline" href="/subscriptions/new">registra una suscripción</Link>,{" "}
              <Link className="underline" href="/agents">vincula un agente</Link> y{" "}
              <Link className="underline" href="/contributions/new">registra trabajo</Link>.
            </p>
          )}
          <div className="grid gap-4 lg:grid-cols-3">
            <UsageChart title="Uso por agente" data={dashboard.agents} />
            <UsageChart title="Uso por proyecto" data={dashboard.projects} />
            <UsageChart title="Uso por cliente" data={dashboard.clients} />
          </div>
          <section>
            <h2 className="text-xl font-semibold">Total de suscripciones</h2>
            {dashboard.totals.length === 0 ? <p>Sin suscripciones activas este mes.</p> : (
              <ul className="mt-2 space-y-1">{dashboard.totals.map((item) => (
                <li key={item.currency}>{money(item.cents, item.currency)}</li>
              ))}</ul>
            )}
          </section>
          <section>
            <h2 className="text-xl font-semibold">Costos por proyecto</h2>
            {dashboard.projectCosts.length === 0 ? <p>Sin costos asignados.</p> : (
              <div className="overflow-x-auto"><table className="mt-2 w-full text-left">
                <thead><tr><th>Cliente</th><th>Proyecto</th><th>Costo</th></tr></thead>
                <tbody>{dashboard.projectCosts.map((item) => (
                  <tr key={`${item.projectId}-${item.currency}`}><td>{item.clientName}</td><td>{item.name}</td><td>{money(item.cents, item.currency)}</td></tr>
                ))}</tbody>
              </table></div>
            )}
          </section>
          <section>
            <h2 className="text-xl font-semibold">Costos por cliente</h2>
            {dashboard.clientCosts.length === 0 ? <p>Sin costos asignados.</p> : (
              <div className="overflow-x-auto"><table className="mt-2 w-full text-left">
                <thead><tr><th>Cliente</th><th>Costo</th></tr></thead>
                <tbody>{dashboard.clientCosts.map((item) => (
                  <tr key={`${item.clientId}-${item.currency}`}><td>{item.name}</td><td>{money(item.cents, item.currency)}</td></tr>
                ))}</tbody>
              </table></div>
            )}
          </section>
          <section>
            <h2 className="text-xl font-semibold">Sin asignar</h2>
            {dashboard.unassigned.length === 0 ? <p>Sin costos pendientes de asignación.</p> : (
              <ul className="mt-2 space-y-1">{dashboard.unassigned.map((item) => (
                <li key={item.currency}>{money(item.cents, item.currency)}</li>
              ))}</ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}
