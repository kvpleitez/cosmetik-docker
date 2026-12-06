"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo iniciar sesión.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("No fue posible conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9E9E5] px-6 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl sm:p-10">
        <Link
          href="/"
          className="text-sm font-semibold text-[#8D4059] hover:text-[#E98979]"
        >
          ← Volver a Cosmetik
        </Link>

        <div className="mt-10 text-center">
          <p className="text-sm font-bold tracking-[0.25em] text-[#D47776]">
            COSMETIK
          </p>

          <h1 className="mt-4 font-serif text-4xl text-[#492B39]">
            ¡Qué bueno verte!
          </h1>

          <p className="mt-3 text-sm text-[#88777E]">
            Inicia sesión y continúa descubriendo tus favoritos.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-9 space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-[#492B39]"
            >
              Correo electrónico
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              required
              className="w-full rounded-xl border border-[#EBDDDD] bg-white px-4 py-3 text-sm text-[#35252D] placeholder:text-[#B09BA2] outline-none transition focus:border-[#D47776] focus:ring-2 focus:ring-[#D47776]/20"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-[#492B39]"
            >
              Contraseña
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tu contraseña"
              required
              className="w-full rounded-xl border border-[#EBDDDD] bg-white px-4 py-3 text-sm text-[#35252D] placeholder:text-[#B09BA2] outline-none transition focus:border-[#D47776] focus:ring-2 focus:ring-[#D47776]/20"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#8D4059] py-4 text-sm font-bold text-white transition hover:bg-[#713248] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <p className="mt-7 text-center text-xs text-[#A18C94]">
          Tu belleza, tu esencia. ♡
        </p>
      </div>
    </main>
  );
}
