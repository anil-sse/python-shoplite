import Image from "next/image";
import Link from "next/link";
import { discountedPrice, type Product } from "@/lib/products";
import { formatPrice } from "@/lib/cart";
import AddToCartButton from "./AddToCartButton";

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span
      className="text-sm tracking-tight text-amber-500"
      aria-label={`Rated ${rating} out of 5`}
    >
      {"★".repeat(full)}
      {"☆".repeat(Math.max(0, 5 - full))}
      <span className="ml-1 text-zinc-600">{rating.toFixed(1)}</span>
    </span>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const price = discountedPrice(product);
  const hasDiscount = product.discountPercentage > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md">
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-square overflow-hidden bg-zinc-100"
      >
        <Image
          src={product.thumbnail}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium capitalize text-indigo-700">
            {product.category}
          </span>
          <Stars rating={product.rating} />
        </div>

        <Link href={`/products/${product.id}`}>
          <h3 className="line-clamp-2 font-semibold leading-snug text-zinc-900 hover:text-indigo-700">
            {product.title}
          </h3>
        </Link>

        <p className="line-clamp-2 text-sm text-zinc-500">
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="text-lg font-bold text-zinc-900">
              {formatPrice(price)}
            </p>
            {hasDiscount && (
              <p className="text-sm text-zinc-400 line-through">
                {formatPrice(product.price)}
              </p>
            )}
          </div>
          <span
            className={`text-xs font-medium ${
              product.stock > 0 ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </span>
        </div>

        <AddToCartButton product={product} compact />
      </div>
    </article>
  );
}

/** Grey pulsing placeholder shown while the product list loads. */
export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-zinc-200 bg-white">
      <div className="aspect-square bg-zinc-200" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-1/3 rounded bg-zinc-200" />
        <div className="h-4 w-full rounded bg-zinc-200" />
        <div className="h-4 w-2/3 rounded bg-zinc-200" />
        <div className="h-9 w-full rounded-lg bg-zinc-200" />
      </div>
    </div>
  );
}
