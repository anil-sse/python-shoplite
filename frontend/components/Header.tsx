"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/cart";

export default function Header() {
  const { count, subtotal, setCartOpen, isLoaded } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-lg font-bold text-white">
            S
          </span>
          <span className="text-xl font-bold tracking-tight text-zinc-900">
            Shoplite
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 sm:flex">
          <Link href="/" className="hover:text-indigo-600">
            Shop
          </Link>
          <Link href="/cart" className="hover:text-indigo-600">
            Cart
          </Link>
          <Link href="/checkout" className="hover:text-indigo-600">
            Checkout
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={`Open cart, ${count} items`}
          className="relative flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-800 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700"
        >
          <span aria-hidden>🛒</span>
          <span className="hidden sm:inline">Cart</span>
          {isLoaded && count > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[11px] font-bold text-white">
              {count}
            </span>
          )}
          <span className="hidden text-zinc-500 md:inline">
            {isLoaded ? formatPrice(subtotal) : "—"}
          </span>
        </button>
      </div>
    </header>
  );
}
