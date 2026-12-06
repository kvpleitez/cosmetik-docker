"use client";

import Link from "next/link";
import { useCart } from "@/context/cart-context";

export default function CartLink() {
  const { cartCount } = useCart();

  return (
    <Link
      href="/carrito"
      className="relative inline-flex items-center gap-2 rounded-full border border-[#EBDDDD] px-5 py-3 text-sm font-semibold text-[#8D4059] transition hover:bg-[#F9E9E5]"
    >
      <span>♡ Carrito</span>

      <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#8D4059] px-1.5 text-xs font-bold text-white">
        {cartCount}
      </span>
    </Link>
  );
}
