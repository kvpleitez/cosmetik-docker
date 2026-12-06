export default function Loading() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#FFFAF8] px-6">
      <div className="text-center">
        <div className="mx-auto mb-6 h-12 w-12 animate-spin rounded-full border-4 border-[#F9E9E5] border-t-[#E98979]" />

        <h2 className="text-xl font-semibold text-[#35252D]">
          Preparando algo especial...
        </h2>

        <p className="mt-2 text-sm text-[#8D4059]">
          Estamos cargando tu experiencia Cosmetik.
        </p>
      </div>
    </main>
  );
}
