"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { useState } from "react";

export default function CartPage() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    total,
    cartCount,
  } = useCart();

  const router = useRouter();

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState("");

  async function handleCheckout() {
    if (cart.length === 0 || isCheckingOut) return;

    setIsCheckingOut(true);
    setCheckoutMessage("");

    try {
      // 1. Crear la orden en Laravel
      const orderResponse = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: cart.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const orderResult = await orderResponse.json();

      if (!orderResponse.ok || !orderResult.success) {
        setCheckoutMessage(
          orderResult.message || "No se pudo crear la orden."
        );
        return;
      }

      const orderId = orderResult.data?.id;

      if (!orderId) {
        setCheckoutMessage(
          "La orden se creó, pero no se recibió su identificador."
        );
        return;
      }

      // 2. Crear el intento de pago en Stripe
      const paymentResponse = await fetch(
        "/api/payments/create-intent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            order_id: orderId,
          }),
        }
      );

      const paymentResult = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentResult.success) {
        setCheckoutMessage(
          paymentResult.message ||
            "La orden se creó, pero no se pudo preparar el pago."
        );
        return;
      }

      const clientSecret = paymentResult.data?.client_secret;

      if (!clientSecret) {
        setCheckoutMessage(
          "Stripe no devolvió los datos necesarios para el pago."
        );
        return;
      }

      // 3. Guardar los datos temporalmente y abrir la pantalla de pago
      sessionStorage.setItem("cosmetik-client-secret", clientSecret);
      sessionStorage.setItem("cosmetik-order-id", String(orderId));

      router.push("/pago");
    } catch {
      setCheckoutMessage(
        "Ocurrió un error al conectar con el servidor."
      );
    } finally {
      setIsCheckingOut(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFFAF8] px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="text-sm font-semibold text-[#8D4059] hover:text-[#D47776]"
        >
          ← Seguir comprando
        </Link>

        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D47776]">
            COSMETIK
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#492B39]">
            Tu carrito
          </h1>

          <p className="mt-2 text-sm text-[#88777E]">
            {cartCount} {cartCount === 1 ? "producto" : "productos"} seleccionados
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="mt-12 rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <p className="text-5xl">♡</p>

            <h2 className="mt-5 text-2xl font-semibold text-[#492B39]">
              Tu carrito está esperando
            </h2>

            <p className="mt-3 text-sm text-[#88777E]">
              Todavía no has agregado productos.
            </p>

            <Link
              href="/#productos"
              className="mt-7 inline-block rounded-full bg-[#8D4059] px-7 py-3 text-sm font-bold text-white hover:bg-[#713248]"
            >
              Explorar productos
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              {cart.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-[#F9E9E5]">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex-1">
                    <h2 className="font-semibold text-[#492B39]">
                      {item.name}
                    </h2>

                    <p className="mt-1 text-sm text-[#8D4059]">
                      ${Number(item.price).toFixed(2)} c/u
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      <div className="flex items-center rounded-full border border-[#EBDDDD]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="px-3 py-1 text-[#8D4059]"
                        >
                          −
                        </button>

                        <span className="min-w-8 text-center text-sm text-[#35252D]">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          disabled={item.quantity >= item.stock}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="px-3 py-1 text-[#8D4059] disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-xs font-semibold text-[#C47C78] hover:text-[#8D4059]"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>

                  <p className="font-bold text-[#8D4059]">
                    ${(Number(item.price) * item.quantity).toFixed(2)}
                  </p>
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-[#492B39]">
                Resumen de compra
              </h2>

              <div className="mt-6 flex justify-between text-sm text-[#88777E]">
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>

              <div className="mt-4 flex justify-between border-t border-[#F1E7E7] pt-5">
                <span className="font-semibold text-[#492B39]">
                  Total
                </span>

                <span className="text-xl font-bold text-[#8D4059]">
                  ${total.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={isCheckingOut || cart.length === 0}
                className="mt-7 w-full rounded-full bg-[#8D4059] py-4 text-sm font-bold text-white transition hover:bg-[#713248] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCheckingOut
                  ? "Preparando tu pago..."
                  : "Continuar con la compra"}
              </button>

              {checkoutMessage && (
                <p
                  role="status"
                  className="mt-4 text-sm text-[#8D4059]"
                >
                  {checkoutMessage}
                </p>
              )}
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
