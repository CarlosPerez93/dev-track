"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("Error en DevTrack:", error);
  }, [error]);
  return (
    <main className="py-8" role="alert">
      <h1 className="text-xl font-semibold">No se pudieron cargar los datos.</h1>
      <p className="mt-2">Comprueba la conexión e inténtalo de nuevo.</p>
      <button className="mt-4 rounded border p-2" onClick={retry}>Reintentar</button>
    </main>
  );
}
