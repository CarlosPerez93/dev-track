"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Usage = { id: string; name: string; contributions: number };

export function UsageChart({ title, data }: { title: string; data: Usage[] }) {
  return (
    <section className="min-w-0 rounded border p-4">
      <h2 className="font-semibold">{title}</h2>
      {data.length === 0 ? <p className="mt-4">Sin contribuciones este mes.</p> : (
        <>
          <div className="mt-4 h-64" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ bottom: 30 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="contributions" name="Contribuciones" fill="#334155" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-3 space-y-1">
            {data.map((item) => <li key={item.id}>{item.name}: {item.contributions}</li>)}
          </ul>
        </>
      )}
    </section>
  );
}
