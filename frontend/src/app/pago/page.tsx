"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { useCart } from "@/context/cart-context";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

interface Order {
  id: number;
  status: string;
  total: string;
  payments?: {
    status: string;
  }[];
}

interface PaymentFormProps {
  orderId: number;
  onConfirmed: (order: Order) => void;
}

function PaymentForm({ orderId, onConfirmed }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();

  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingPayment, setIsCheckingPayment] = useState(true);
  const [showPaymentElement, setShowPaymentElement] = useState(false);
  const [message, setMessage] = useState("");

  const confirmOrder = useCallback(async () => {
    setMessage("Verificando la confirmación de tu compra...");

    // Esperamos hasta 90 segundos la confirmación del webhook.
    for (let attempt = 0; attempt < 45; attempt++) {
      try {
        const response = await fetch("/api/orders", {
          method: "GET",
          cache: "no-store",
        });

        if (response.ok) {
          const result = await response.json();
          const orders: Order[] = result.data || [];

          const order = orders.find(
            (item) => item.id === orderId
          );

          if (
            order?.status === "paid" &&
            order.payments?.some(
              (payment) => payment.status === "paid"
            )
          ) {
            onConfirmed(order);
            return true;
          }
        }
      } catch {
        // Continuamos intentando consultar la orden.
      }

      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    setMessage(
      "Stripe recibió tu pago, pero todavía no podemos confirmar la actualización de tu pedido. No vuelvas a pagar. Puedes consultar el estado en Mis pedidos."
    );

    return false;
  }, [orderId, onConfirmed]);

  // Antes de mostrar el formulario, comprobamos el estado del pago.
  useEffect(() => {
    if (!stripe) return;

    let active = true;

    async function initializePayment() {
      const secret = sessionStorage.getItem(
        "cosmetik-client-secret"
      );

      if (!secret) {
        if (active) {
          setMessage("No encontramos los datos de esta compra.");
          setIsCheckingPayment(false);
        }
        return;
      }

      try {
        const { paymentIntent, error } =
          await stripe!.retrievePaymentIntent(secret);

        if (!active) return;

        if (error || !paymentIntent) {
          setMessage(
            error?.message || "No se pudo verificar el estado del pago."
          );
          setIsCheckingPayment(false);
          return;
        }

        if (
          paymentIntent.status === "succeeded" ||
          paymentIntent.status === "processing"
        ) {
          setIsProcessing(true);

          await confirmOrder();

          if (active) {
            setIsProcessing(false);
            setIsCheckingPayment(false);
          }

          return;
        }

        if (paymentIntent.status === "canceled") {
          setMessage(
            "Este intento de pago fue cancelado. No se puede reutilizar."
          );
          setIsCheckingPayment(false);
          return;
        }

        if (active) {
          setShowPaymentElement(true);
          setIsCheckingPayment(false);
        }
      } catch {
        if (active) {
          setMessage("No se pudo verificar el estado de tu pago.");
          setIsCheckingPayment(false);
        }
      }
    }

    initializePayment();

    return () => {
      active = false;
    };
  }, [stripe, confirmOrder]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!stripe || !elements || isProcessing) return;

    setIsProcessing(true);
    setMessage("");

    try {
      const result = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/pago`,
        },
        redirect: "if_required",
      });

      if (result.error) {
        setMessage(
          result.error.message || "No se pudo procesar el pago."
        );
        return;
      }

      if (
        result.paymentIntent?.status === "succeeded" ||
        result.paymentIntent?.status === "processing"
      ) {
        setShowPaymentElement(false);
        await confirmOrder();
      } else {
        setMessage(
          "Tu pago todavía está siendo procesado. No vuelvas a pagar."
        );
      }
    } catch {
      setMessage("Ocurrió un error al procesar el pago.");
    } finally {
      setIsProcessing(false);
    }
  }

  if (isCheckingPayment) {
    return (
      <div className="py-10 text-center">
        <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-[#F9E9E5] border-t-[#8D4059]" />
        <p className="text-sm text-[#8D4059]">
          Comprobando el estado de tu pago...
        </p>
      </div>
    );
  }

  if (!showPaymentElement) {
    return (
      <div className="py-5 text-center">
        <p
          role="status"
          aria-live="polite"
          className="text-sm leading-7 text-[#8D4059]"
        >
          {message}
        </p>

        <Link
          href="/mis-ordenes"
          className="mt-6 inline-block rounded-full bg-[#8D4059] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#713248]"
        >
          Consultar mis pedidos
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="rounded-2xl border border-[#F1E4E2] bg-white p-5">
        <PaymentElement />
      </div>

      {message && (
        <p
          role="status"
          aria-live="polite"
          className="mt-5 text-sm font-medium text-[#8D4059]"
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={!stripe || !elements || isProcessing}
        className="mt-7 w-full rounded-full bg-[#8D4059] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#713248] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isProcessing ? "Verificando pago..." : "Pagar ahora"}
      </button>
    </form>
  );
}

export default function PaymentPage() {
  const [clientSecret, setClientSecret] = useState("");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmedOrder, setConfirmedOrder] =
    useState<Order | null>(null);

  const { clearCart } = useCart();

  useEffect(() => {
    const savedSecret = sessionStorage.getItem(
      "cosmetik-client-secret"
    );

    const savedOrderId = sessionStorage.getItem(
      "cosmetik-order-id"
    );

    if (savedSecret && savedOrderId) {
      setClientSecret(savedSecret);
      setOrderId(Number(savedOrderId));
    }

    setLoading(false);
  }, []);

  const handleConfirmed = useCallback(
    (order: Order) => {
      clearCart();

      sessionStorage.removeItem("cosmetik-client-secret");
      sessionStorage.removeItem("cosmetik-order-id");

      setConfirmedOrder(order);
    },
    [clearCart]
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FFFAF8] p-8 text-center text-[#8D4059]">
        Preparando tu pago...
      </main>
    );
  }

  if (confirmedOrder) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFAF8] px-6 py-16">
        <div className="w-full max-w-xl rounded-3xl bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F9E9E5] text-4xl text-[#8D4059]">
            ✓
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-[#D47776]">
            COSMETIK
          </p>

          <h1 className="mt-4 font-serif text-4xl text-[#492B39]">
            ¡Gracias por tu compra!
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#88777E]">
            Tu pago fue confirmado y tu pedido se ha registrado correctamente.
          </p>

          <div className="mt-8 rounded-2xl bg-[#FFFAF8] p-5 text-left">
            <div className="flex justify-between text-sm">
              <span className="text-[#88777E]">Número de pedido</span>
              <span className="font-bold text-[#492B39]">
                #{confirmedOrder.id}
              </span>
            </div>

            <div className="mt-4 flex justify-between">
              <span className="text-sm text-[#88777E]">Total pagado</span>
              <span className="text-lg font-bold text-[#8D4059]">
                ${Number(confirmedOrder.total).toFixed(2)}
              </span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-[#88777E]">Estado</span>
              <span className="font-bold text-green-700">
                Pagado
              </span>
            </div>
          </div>

          <Link
            href="/mis-ordenes"
            className="mt-8 inline-block w-full rounded-full bg-[#8D4059] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#713248]"
          >
            Ver mis pedidos
          </Link>

          <Link
            href="/"
            className="mt-4 inline-block text-sm font-semibold text-[#8D4059] hover:text-[#D47776]"
          >
            Volver a la tienda
          </Link>
        </div>
      </main>
    );
  }

  if (!clientSecret || !orderId) {
    return (
      <main className="min-h-screen bg-[#FFFAF8] px-6 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#492B39]">
          No hay ningún pago pendiente
        </h1>

        <p className="mt-4 text-sm text-[#88777E]">
          Primero debes crear una orden desde tu carrito.
        </p>

        <Link
          href="/carrito"
          className="mt-7 inline-block rounded-full bg-[#8D4059] px-7 py-3 text-sm font-bold text-white"
        >
          Volver al carrito
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFFAF8] px-6 py-14">
      <div className="mx-auto max-w-xl">
        <Link
          href="/carrito"
          className="text-sm font-semibold text-[#8D4059] hover:text-[#D47776]"
        >
          ← Volver al carrito
        </Link>

        <div className="mt-8 rounded-3xl bg-white p-7 shadow-sm sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D47776]">
            COSMETIK
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#492B39]">
            Finalizar compra
          </h1>

          <p className="mt-3 text-sm text-[#88777E]">
            Completa los datos de pago para finalizar tu pedido de forma segura.
          </p>

          <div className="my-8 border-t border-[#F1E7E7]" />

          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: {
                theme: "stripe",
                variables: {
                  colorPrimary: "#8D4059",
                  borderRadius: "12px",
                  fontFamily: "Arial, sans-serif",
                },
              },
            }}
          >
            <PaymentForm
              orderId={orderId}
              onConfirmed={handleConfirmed}
            />
          </Elements>
        </div>
      </div>
    </main>
  );
}
