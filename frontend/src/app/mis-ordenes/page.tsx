"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price: string;
  product?: {
    name: string;
  };
}

interface Order {
  id: number;
  total: string;
  status: string;
  created_at: string;
  items: OrderItem[];
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await fetch("/api/orders", {
          cache: "no-store",
        });

        const result = await response.json();

        if (response.status === 401) {
          window.location.href = "/login";
          return;
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "No se pudieron cargar tus pedidos."
          );
        }

        setOrders(result.data || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Ocurrió un error al consultar tus pedidos."
        );
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  function getStatusLabel(status: string) {
    const statuses: Record<string, string> = {
      paid: "Pagado",
      pending: "Pendiente",
      cancelled: "Cancelado",
      failed: "Fallido",
    };

    return statuses[status] || status;
  }

  function getStatusStyle(status: string) {
    if (status === "paid") {
      return "bg-green-50 text-green-700";
    }

    if (status === "cancelled" || status === "failed") {
      return "bg-red-50 text-red-700";
    }

    return "bg-amber-50 text-amber-700";
  }

  return (
    <main className="min-h-screen bg-[#FFFAF8] px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="text-sm font-semibold text-[#8D4059] hover:text-[#D47776]"
        >
          ← Volver a la tienda
        </Link>

        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D47776]">
            COSMETIK
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#492B39]">
            Mis pedidos
          </h1>

          <p className="mt-2 text-sm text-[#88777E]">
            Consulta tus compras y revisa el estado de cada pedido.
          </p>
        </div>

        {loading ? (
          <div className="mt-12 rounded-3xl bg-white p-10 text-center text-[#8D4059]">
            Cargando tus pedidos...
          </div>
        ) : error ? (
          <div className="mt-12 rounded-3xl bg-white p-10 text-center">
            <p className="text-sm text-[#8D4059]">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full bg-[#8D4059] px-6 py-3 text-sm font-bold text-white"
            >
              Intentar nuevamente
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-12 rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <p className="text-5xl">♡</p>

            <h2 className="mt-5 text-2xl font-semibold text-[#492B39]">
              Aún no tienes pedidos
            </h2>

            <p className="mt-3 text-sm text-[#88777E]">
              Cuando realices tu primera compra, aparecerá aquí.
            </p>

            <Link
              href="/"
              className="mt-7 inline-block rounded-full bg-[#8D4059] px-7 py-3 text-sm font-bold text-white hover:bg-[#713248]"
            >
              Explorar productos
            </Link>
          </div>
        ) : (
          <div className="mt-10 space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#D47776]">
                      Pedido #{order.id}
                    </p>

                    <p className="mt-2 text-sm text-[#88777E]">
                      {new Date(order.created_at).toLocaleDateString(
                        "es-SV",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${getStatusStyle(
                      order.status
                    )}`}
                  >
                    {getStatusLabel(order.status)}
                  </span>
                </div>

                <div className="my-6 border-t border-[#F1E7E7]" />

                <div className="space-y-3">
                  {order.items?.map((item, index) => (
                    <div
                      key={`${item.product_id}-${index}`}
                      className="flex justify-between gap-4 text-sm"
                    >
                      <span className="text-[#88777E]">
                        {item.product?.name ||
                          `Producto #${item.product_id}`}{" "}
                        × {item.quantity}
                      </span>

                      <span className="font-medium text-[#492B39]">
                        $
                        {(
                          Number(item.price) * item.quantity
                        ).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-between border-t border-[#F1E7E7] pt-5">
                  <span className="font-semibold text-[#492B39]">
                    Total del pedido
                  </span>

                  <span className="text-xl font-bold text-[#8D4059]">
                    ${Number(order.total).toFixed(2)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
