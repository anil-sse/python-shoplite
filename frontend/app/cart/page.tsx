"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice, lineTotal, shippingCost, unitPrice } from "@/lib/cart";

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart, isLoaded } =
    useCart();

  if (!isLoaded) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold text-zinc-900">Your Cart</h1>
        <p className="mt-8 text-zinc-500">Loading your cart…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <p className="text-5xl" aria-hidden>
          🛒
        </p>
        <h1 className="mt-4 text-3xl font-bold text-zinc-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-zinc-500">
          Browse the catalogue and add something you like.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const shipping = shippingCost(subtotal);
  const total = subtotal + shipping;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-3xl font-bold text-zinc-900">Your Cart</h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-sm font-medium text-red-600 hover:underline"
        >
          Clear cart
        </button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white lg:col-span-2">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4 p-4">
              <Link
                href={`/products/${item.id}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-zinc-100"
              >
                <Image
                  src={item.thumbnail}
                  alt={item.title}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.id}`}
                  className="font-semibold text-zinc-900 hover:text-indigo-700"
                >
                  {item.title}
                </Link>
                <p className="text-sm text-zinc-500">
                  {formatPrice(unitPrice(item))} each
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.title}`}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="h-8 w-8 rounded-md border border-zinc-300 hover:bg-zinc-100"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.title}`}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="h-8 w-8 rounded-md border border-zinc-300 hover:bg-zinc-100"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="ml-2 text-sm font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-bold text-zinc-900">
                {formatPrice(lineTotal(item))}
              </p>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-zinc-900">Order Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-500">Subtotal</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-500">Shipping</dt>
              <dd className="font-medium">
                {shipping === 0 ? "Free" : formatPrice(shipping)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-bold">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>
          {shipping > 0 && (
            <p className="mt-3 text-xs text-zinc-500">
              Add {formatPrice(50 - subtotal)} more for free shipping.
            </p>
          )}
          <Link
            href="/checkout"
            className="mt-5 block rounded-lg bg-indigo-600 px-4 py-3 text-center font-semibold text-white hover:bg-indigo-700"
          >
            Proceed to Checkout
          </Link>
          <Link
            href="/"
            className="mt-2 block text-center text-sm font-medium text-indigo-600 hover:underline"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
