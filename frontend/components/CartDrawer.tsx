"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice, lineTotal, unitPrice } from "@/lib/cart";

export default function CartDrawer() {
  const { items, subtotal, isCartOpen, setCartOpen, updateQuantity, removeItem } =
    useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-label="Shopping cart">
      <button
        aria-label="Close cart"
        onClick={() => setCartOpen(false)}
        className="absolute inset-0 bg-black/50"
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <h2 className="text-lg font-bold text-zinc-900">
            Your Cart ({items.reduce((n, i) => n + i.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="rounded-full px-3 py-1 text-xl text-zinc-500 hover:bg-zinc-100"
          >
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-4xl" aria-hidden>
              🛒
            </p>
            <p className="font-semibold text-zinc-800">Your cart is empty</p>
            <p className="text-sm text-zinc-500">
              Add some products and they will show up here.
            </p>
            <Link
              href="/"
              onClick={() => setCartOpen(false)}
              className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-zinc-100 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 py-4">
                  <Link
                    href={`/products/${item.id}`}
                    onClick={() => setCartOpen(false)}
                    className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-100"
                  >
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-900">
                      {item.title}
                    </p>
                    <p className="text-sm text-zinc-500">
                      {formatPrice(unitPrice(item))} each
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.title}`}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="h-7 w-7 rounded-md border border-zinc-300 text-sm hover:bg-zinc-100"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.title}`}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="h-7 w-7 rounded-md border border-zinc-300 text-sm hover:bg-zinc-100"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="ml-auto text-xs font-medium text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-zinc-900">
                    {formatPrice(lineTotal(item))}
                  </p>
                </li>
              ))}
            </ul>

            <div className="border-t border-zinc-200 px-5 py-4">
              <div className="mb-3 flex justify-between text-sm">
                <span className="text-zinc-500">Subtotal</span>
                <span className="font-bold text-zinc-900">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/cart"
                  onClick={() => setCartOpen(false)}
                  className="flex-1 rounded-lg border border-zinc-300 px-4 py-2.5 text-center text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
                >
                  View Cart
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Checkout
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
