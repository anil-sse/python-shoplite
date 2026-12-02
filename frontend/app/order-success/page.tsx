import { Suspense } from "react";
import Link from "next/link";
import OrderSuccessClient from "@/components/OrderSuccessClient";

interface PageProps {
  // Next.js 16: searchParams is a Promise — always await it.
  searchParams: Promise<{ orderId?: string }>;
}

/**
 * The searchParams read must sit inside a <Suspense> boundary: with Cache
 * Components enabled, awaiting searchParams at the top of the page blocks
 * prerendering and fails the build. The boundary lets the shell render
 * statically and streams the order id in.
 */
async function OrderSuccessContent({ searchParams }: PageProps) {
  const { orderId } = await searchParams;

  return (
    <>
      <p className="mt-2 text-zinc-600">
        Your order has been placed successfully. A confirmation email is on its
        way (demo only — no real email is sent).
      </p>

      {orderId ? (
        <p className="mx-auto mt-6 inline-block rounded-lg border border-zinc-200 bg-zinc-50 px-5 py-3 text-sm">
          Order ID:{" "}
          <span className="font-mono font-bold text-zinc-900">{orderId}</span>
        </p>
      ) : (
        <p className="mt-6 text-sm text-zinc-500">
          No order ID was provided in the URL.
        </p>
      )}

      <OrderSuccessClient />
    </>
  );
}

export default function OrderSuccessPage({ searchParams }: PageProps) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <p
        className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-600"
        aria-hidden
      >
        ✓
      </p>
      <h1 className="mt-6 text-3xl font-bold text-zinc-900">
        Thank you for your order!
      </h1>

      <Suspense
        fallback={<p className="mt-6 text-sm text-zinc-500">Loading your order…</p>}
      >
        <OrderSuccessContent searchParams={searchParams} />
      </Suspense>

      <div className="mt-8 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Continue shopping
        </Link>
        <Link
          href="/cart"
          className="rounded-lg border border-zinc-300 px-6 py-3 font-semibold text-zinc-800 hover:bg-zinc-50"
        >
          View cart
        </Link>
      </div>
    </div>
  );
}
