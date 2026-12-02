"use client";

import { useState } from "react";
import Image from "next/image";
import AddToCartButton from "./AddToCartButton";
import type { Product } from "@/lib/products";

/** Image gallery with clickable thumbnails (product detail page). */
export function ProductGallery({ product }: { product: Product }) {
  const images = product.images.length ? product.images : [product.thumbnail];
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
        <Image
          src={images[active]}
          alt={product.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              aria-pressed={i === active}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                i === active ? "border-indigo-600" : "border-zinc-200"
              }`}
            >
              <Image
                src={src}
                alt={`${product.title} thumbnail ${i + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Quantity selector + Add to Cart (product detail page). */
export function BuyBox({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const max = Math.min(product.stock, 99);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-lg border border-zinc-300">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={quantity <= 1}
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="px-3 py-2.5 text-lg disabled:text-zinc-300"
        >
          −
        </button>
        <span className="w-10 text-center font-semibold" aria-live="polite">
          {quantity}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={quantity >= max}
          onClick={() => setQuantity((q) => Math.min(max, q + 1))}
          className="px-3 py-2.5 text-lg disabled:text-zinc-300"
        >
          +
        </button>
      </div>
      <div className="min-w-48 flex-1">
        <AddToCartButton product={product} quantity={quantity} />
      </div>
    </div>
  );
}
