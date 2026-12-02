import { Suspense } from "react";
import { fetchCategories, fetchProducts } from "@/lib/products";
import ProductGrid from "@/components/ProductGrid";
import { ProductCardSkeleton } from "@/components/ProductCard";

function GridSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-label="Loading products"
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

async function Catalogue() {
  // Server-side fetch: the full catalogue (the FastAPI backend serves ~194 products)
  // plus categories, in parallel. If the API is down, fetchProducts /
  // fetchCategories fall back to the local list in lib/products.ts.
  const [{ products, total }, categories] = await Promise.all([
    fetchProducts({ limit: 200 }),
    fetchCategories(),
  ]);

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-16 text-center">
        <p className="text-lg font-semibold text-zinc-800">
          Products could not be loaded
        </p>
        <p className="mt-1 text-sm text-zinc-500">
          The product service is unreachable and no fallback products are
          available. Please try again in a moment.
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="mb-2 text-sm text-zinc-500">
        {total} products from the Shoplite API — search, filter by category, sort, and
        load more below.
      </p>
      <ProductGrid products={products} categories={categories} />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          Shop the latest products
        </h1>
        <p className="mt-2 max-w-2xl text-zinc-600">
          Simple, fast shopping. Free shipping on orders over $50 — no account
          needed, no real payments taken.
        </p>
      </div>

      <Suspense fallback={<GridSkeleton />}>
        <Catalogue />
      </Suspense>
    </div>
  );
}
