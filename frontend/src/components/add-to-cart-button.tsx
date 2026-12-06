"use client";

import { useCart } from "@/context/cart-context";

interface AddToCartButtonProps {
  product: {
    id: number;
    name: string;
    price: string;
    image: string | null;
    stock: number;
  };
}

export default function AddToCartButton({
  product,
}: AddToCartButtonProps) {
  const { addToCart } = useCart();

  const unavailable = product.stock <= 0;

  return (
    <button
      type="button"
      disabled={unavailable}
      onClick={() => addToCart(product)}
      className="rounded-full bg-[#8D4059] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#713248] disabled:cursor-not-allowed disabled:bg-gray-300"
    >
      {unavailable ? "Agotado" : "Agregar al carrito"}
    </button>
  );
}
