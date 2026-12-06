import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { getProducts } from "@/lib/api";
import AddToCartButton from "@/components/add-to-cart-button";
import CartLink from "@/components/cart-link";
import LogoutButton from "@/components/logout-button";

async function Navigation() {
  const cookieStore = await cookies();
  const isAuthenticated = Boolean(
    cookieStore.get("auth_token")?.value
  );

  return (
    <nav className="sticky top-0 z-50 border-b border-[#F1E4E2] bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-5">
        <Link
          href="/"
          className="text-2xl font-bold tracking-[0.16em] text-[#8D4059]"
        >
          COSMETIK<span className="text-[#E98979]">.</span>
        </Link>

        <div className="hidden items-center gap-9 text-sm font-medium text-[#65545C] md:flex">
          <Link href="/" className="transition hover:text-[#E98979]">
            Inicio
          </Link>

          <a href="#productos" className="transition hover:text-[#E98979]">
            Productos
          </a>

          <a href="#nosotros" className="transition hover:text-[#E98979]">
            Nosotros
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <CartLink />

          {isAuthenticated ? (
            <>
              <Link
                href="/mis-ordenes"
                className="rounded-full px-3 py-2 text-xs font-semibold text-[#8D4059] transition hover:bg-[#F9E9E5] sm:px-4 sm:text-sm"
              >
                Mis pedidos
              </Link>

              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-2 text-xs font-semibold text-[#8D4059] transition hover:bg-[#F9E9E5] sm:px-4 sm:text-sm"
              >
                Iniciar sesión
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-[#8D4059] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#713248] sm:px-5 sm:py-3 sm:text-sm"
              >
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

async function ProductCatalog() {
  const products = await getProducts();
  const activeProducts = products.filter((product) => product.is_active);

  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {activeProducts.map((product, index) => (
        <article
          key={product.id}
          className="group overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
          <div
            className={`relative aspect-[4/4.5] overflow-hidden ${
              index % 3 === 0
                ? "bg-[#F9E5E1]"
                : index % 3 === 1
                  ? "bg-[#F3E8E9]"
                  : "bg-[#F5EBD9]"
            }`}
          >
            {product.image && (
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            )}

            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold tracking-wide text-[#8D4059]">
              COSMETIK
            </span>
          </div>

          <div className="p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C47C78]">
              Cuidado facial
            </p>

            <h3 className="mt-2 text-xl font-semibold text-[#35252D]">
              {product.name}
            </h3>

            <p className="mt-3 min-h-[48px] text-sm leading-6 text-[#82747A]">
              {product.description}
            </p>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#F1E7E7] pt-5">
              <span className="text-2xl font-bold text-[#8D4059]">
                ${Number(product.price).toFixed(2)}
              </span>

              <AddToCartButton
                product={{
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  image: product.image,
                  stock: product.stock,
                }}
              />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FFFAF8] text-[#35252D]">
      {/* Navegación */}
      <Suspense
        fallback={
          <nav className="border-b border-[#F1E4E2] bg-white px-6 py-5">
            <div className="mx-auto max-w-7xl font-bold tracking-widest text-[#8D4059]">
              COSMETIK.
            </div>
          </nav>
        }
      >
        <Navigation />
      </Suspense>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#F9E9E5]">
        <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[#E98979]/20 blur-2xl" />
        <div className="absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-[#DCA8B5]/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="inline-block rounded-full bg-white/80 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A65D70]">
              Tu momento, tu belleza
            </span>

            <h1 className="mt-7 max-w-xl text-5xl font-bold leading-[1.12] tracking-tight text-[#492B39] md:text-7xl">
              Tu piel merece
              <span className="block font-serif font-normal italic text-[#D47776]">
                sentirse increíble.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-[#775F68]">
              Encuentra tus esenciales de belleza y crea una rutina
              que te haga sentir bien todos los días.
            </p>

            <a
              href="#productos"
              className="mt-9 inline-flex rounded-full bg-[#8D4059] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#8D4059]/20 transition hover:-translate-y-1 hover:bg-[#713248]"
            >
              Explorar productos →
            </a>

            <p className="mt-6 text-sm font-medium text-[#A16D79]">
              Belleza, cuidado y confianza en cada detalle.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -right-5 -top-5 h-full w-full rounded-[48%] bg-[#E98979]" />

            <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[48%] bg-gradient-to-br from-[#E9B9AD] via-[#D98C87] to-[#8D4059] p-8">
              <div className="absolute inset-5 rounded-[48%] border border-white/30" />

              <div className="relative text-center text-white">
                <p className="text-sm font-semibold tracking-[0.35em]">
                  COSMETIK
                </p>

                <p className="mt-5 font-serif text-5xl italic leading-tight">
                  Love your
                  <br />
                  natural glow.
                </p>

                <div className="mx-auto mt-7 h-px w-16 bg-white/70" />

                <p className="mt-5 text-xs tracking-[0.25em]">
                  BEAUTY · CARE · YOU
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-7 rotate-[-8deg] rounded-2xl bg-white px-5 py-4 shadow-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#C47C78]">
                Tu rutina
              </p>

              <p className="mt-1 font-serif text-lg italic text-[#492B39]">
                Empieza aquí ♡
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section id="nosotros" className="border-b border-[#F1E4E2] bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 text-center sm:grid-cols-3">
          <div>
            <p className="font-semibold text-[#8D4059]">Cuidado para ti</p>
            <p className="mt-1 text-sm text-[#88777E]">
              Productos para tu rutina diaria
            </p>
          </div>

          <div>
            <p className="font-semibold text-[#8D4059]">Belleza accesible</p>
            <p className="mt-1 text-sm text-[#88777E]">
              Siéntete increíble sin gastar de más
            </p>
          </div>

          <div>
            <p className="font-semibold text-[#8D4059]">Tu esencia primero</p>
            <p className="mt-1 text-sm text-[#88777E]">
              El cuidado también es para ti
            </p>
          </div>
        </div>
      </section>

      {/* Catálogo */}
      <section id="productos" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D47776]">
              Encuentra tus favoritos
            </p>

            <h2 className="mt-3 font-serif text-4xl text-[#492B39] md:text-5xl">
              Un poquito de amor para tu piel.
            </h2>
          </div>

          <p className="max-w-xs text-sm leading-6 text-[#88777E]">
            Esenciales de belleza para acompañarte en cada momento.
          </p>
        </div>

        <Suspense
          fallback={
            <p className="py-16 text-center text-[#8D4059]">
              Preparando tus favoritos...
            </p>
          }
        >
          <ProductCatalog />
        </Suspense>
      </section>

      {/* Mensaje final */}
      <section className="bg-[#8D4059] px-6 py-16 text-center text-white">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F6C9C1]">
          COSMETIK
        </p>

        <h2 className="mt-4 font-serif text-4xl italic md:text-5xl">
          Tu belleza, tu esencia.
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/80">
          Porque sentirte bien contigo misma nunca pasa de moda.
        </p>
      </section>

      <footer className="bg-[#35252D] px-6 py-7 text-center text-xs text-white/70">
        © 2026 Cosmetik. Todos los derechos reservados.
      </footer>
    </main>
  );
}
