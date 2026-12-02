import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:px-6">
        <p>
          <span className="font-semibold text-zinc-800">Shoplite</span> — a
          demo storefront built with Next.js. No real orders or payments.
        </p>
        <p>
          Products &amp; images via{" "}
          <a
            href="https://dummyjson.com/products"
            target="_blank"
            rel="noreferrer"
            className="text-indigo-600 hover:underline"
          >
            dummyJSON
          </a>
          {" · "}
          <Link href="/" className="hover:text-indigo-600">
            Shop
          </Link>
          {" · "}
          <Link href="/cart" className="hover:text-indigo-600">
            Cart
          </Link>
        </p>
      </div>
    </footer>
  );
}
