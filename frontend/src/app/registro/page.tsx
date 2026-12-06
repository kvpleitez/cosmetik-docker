"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password !== passwordConfirmation) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const validationErrors = data.errors
          ? Object.values(data.errors).flat().join(" ")
          : "";

        setError(validationErrors || data.message || "No se pudo crear la cuenta.");
        return;
      }

      if (data.user && !document.cookie.includes("auth_token")) {
        router.push("/login");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("No fue posible conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#EBDDDD] bg-white px-4 py-3 text-sm text-[#35252D] placeholder:text-[#B09BA2] outline-none transition focus:border-[#D47776] focus:ring-2 focus:ring-[#D47776]/20";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F9E9E5] px-6 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl sm:p-10">
        <Link
          href="/"
          className="text-sm font-semibold text-[#8D4059] hover:text-[#E98979]"
        >
          ← Volver a Cosmetik
        </Link>

        <div className="mt-8 text-center">
          <p className="text-sm font-bold tracking-[0.25em] text-[#D47776]">
            COSMETIK
          </p>

          <h1 className="mt-4 font-serif text-4xl text-[#492B39]">
            ¡Únete a nosotros!
          </h1>

          <p className="mt-3 text-sm text-[#88777E]">
            Crea tu cuenta y descubre tus nuevos favoritos.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold text-[#492B39]">
              Nombre completo
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#492B39]">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#492B39]">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              minLength={8}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="confirmation" className="mb-2 block text-sm font-semibold text-[#492B39]">
              Confirmar contraseña
            </label>
            <input
              id="confirmation"
              type="password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              placeholder="Repite tu contraseña"
              minLength={8}
              required
              className={inputClass}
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
            {loading ? "Creando cuenta..." : "Crear mi cuenta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#88777E]">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-bold text-[#8D4059] hover:text-[#D47776]">
            Inicia sesión
          </Link>
        </p>
      </div>
    </main>
  );
}
