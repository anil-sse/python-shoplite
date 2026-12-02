"use client";

import { useEffect, useMemo, useState } from "react";
import type { Category, Product } from "@/lib/products";
import { discountedPrice } from "@/lib/products";
import ProductCard, { ProductCardSkeleton } from "./ProductCard";
import SearchFilter, { type SortKey } from "./SearchFilter";

const PAGE_SIZE = 12;

function sortProducts(products: Product[], sort: SortKey): Product[] {
  const list = [...products];
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => discountedPrice(a) - discountedPrice(b));
    case "price-desc":
      return list.sort((a, b) => discountedPrice(b) - discountedPrice(a));
    case "rating-desc":
      return list.sort((a, b) => b.rating - a.rating);
    default:
      return list;
  }
}

/**
 * Client-side catalogue: search (debounced 300 ms), category filter, sort
 * and load-more pagination over the full product list fetched server-side
 * on the home page. Filtering here keeps every keystroke instant and
 * avoids a round-trip per filter change.
 */
export default function ProductGrid({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Debounce the search input so we only re-filter once the user pauses.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setVisible(PAGE_SIZE);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const searching = searchInput !== search;

  const filtered = useMemo(() => {
    let list = products;
    if (category) list = list.filter((p) => p.category === category);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q),
      );
    }
    return sortProducts(list, sort);
  }, [products, category, search, sort]);

  const shown = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setSort("featured");
    setVisible(PAGE_SIZE);
  };

  return (
    <section aria-label="Products">
      {/* Search / filter / sort bar */}
      <SearchFilter
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        category={category}
        onCategoryChange={(value) => {
          setCategory(value);
          setVisible(PAGE_SIZE);
        }}
        sort={sort}
        onSortChange={setSort}
        categories={categories}
      />

      <p className="mb-4 text-sm text-zinc-500" aria-live="polite">
        {searching
          ? "Searching…"
          : `${filtered.length} product${filtered.length === 1 ? "" : "s"} found`}
      </p>

      {searching ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-16 text-center">
          <p className="text-lg font-semibold text-zinc-800">
            No products match your search
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Try a different keyword or clear the filters below.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="rounded-lg border border-indigo-600 px-6 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
              >
                Load more ({filtered.length - visible} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
