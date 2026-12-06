"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Error en Cosmetik:", error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#FFFAF8] px-6">
      <div className="max-w-md text-center">
        <div className="mb-5 text-5xl">🌸</div>

        <h2 className="text-2xl font-bold text-[#35252D]">
          ¡Ups! Algo no salió como esperábamos.
        </h2>

        <p className="mt-3 text-sm leading-6 text-[#8D4059]">
          Tuvimos un problema al cargar esta página. Puedes intentarlo
          nuevamente.
        </p>

        <button
          onClick={() => reset()}
          className="mt-7 rounded-full bg-[#8D4059] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#703148]"
        >
          Intentar nuevamente
        </button>
      </div>
    </main>
  );
}
