import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { discountedPrice, fetchProduct } from "@/lib/products";
import { formatPrice } from "@/lib/cart";
import { BuyBox, ProductGallery } from "@/components/ProductDetailClient";

interface PageProps {
  // Next.js 16: params is a Promise — always await it.
  params: Promise<{ id: string }>;
}

// This route reads `params` and fetches one product per id, so it cannot be
// prerendered into a static shell. `instant = false` is Next 16's opt-out
// of instant-navigation validation for a blocking (dynamic) route.
export const instant = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProduct(id);
  return {
    title: product ? `${product.title} — Shoplite` : "Product not found — Shoplite",
    description: product?.description,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const product = await fetchProduct(id);
  if (!product) notFound();

  const price = discountedPrice(product);
  const hasDiscount = product.discountPercentage > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="text-sm font-medium text-indigo-600 hover:underline"
      >
        ← Back to products
      </Link>

      <div className="mt-4 grid gap-10 md:grid-cols-2">
        <ProductGallery product={product} />

        <div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium capitalize text-indigo-700">
            {product.category}
          </span>
          {product.brand && (
            <span className="ml-2 text-sm text-zinc-500">{product.brand}</span>
          )}

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900">
            {product.title}
          </h1>

          <p className="mt-2 text-amber-500" aria-label={`Rated ${product.rating} out of 5`}>
            {"★".repeat(Math.round(product.rating))}
            {"☆".repeat(Math.max(0, 5 - Math.round(product.rating)))}
            <span className="ml-2 text-sm text-zinc-600">
              {product.rating.toFixed(1)} / 5
            </span>
          </p>

          <p className="mt-4 leading-relaxed text-zinc-600">
            {product.description}
          </p>

          <div className="mt-6 flex items-baseline gap-3">
            <p className="text-3xl font-bold text-zinc-900">
              {formatPrice(price)}
            </p>
            {hasDiscount && (
              <>
                <p className="text-lg text-zinc-400 line-through">
                  {formatPrice(product.price)}
                </p>
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-sm font-bold text-red-700">
                  Save {Math.round(product.discountPercentage)}%
                </span>
              </>
            )}
          </div>

          <p
            className={`mt-2 text-sm font-medium ${
              product.stock > 0 ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {product.stock > 0
              ? `${product.stock} in stock — order soon`
              : "Currently out of stock"}
          </p>

          {product.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-6 border-t border-zinc-200 pt-6">
            <BuyBox product={product} />
            <p className="mt-3 text-xs text-zinc-400">
              Free shipping on orders over $50 · Demo checkout — no payment is
              taken.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
