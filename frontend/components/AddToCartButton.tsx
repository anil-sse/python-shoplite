"use client";

import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/products";

/**
 * Small "Add to Cart" button used on cards and the product detail page.
 * Opens the cart drawer after adding so the user gets immediate feedback.
 */
export default function AddToCartButton({
  product,
  quantity = 1,
  compact = false,
}: {
  product: Product;
  quantity?: number;
  compact?: boolean;
}) {
  const { addItem, setCartOpen } = useCart();

  return (
    <button
      type="button"
      disabled={product.stock <= 0}
      onClick={() => {
        addItem(product, quantity);
        setCartOpen(true);
      }}
      className={`rounded-lg bg-indigo-600 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-zinc-300 ${
        compact ? "mt-2 w-full px-3 py-2 text-sm" : "px-5 py-3 text-base"
      }`}
    >
      {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
    </button>
  );
}
