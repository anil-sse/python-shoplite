"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatPrice, lineTotal, shippingCost, unitPrice } from "@/lib/cart";

interface FormValues {
  name: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
}

const EMPTY_FORM: FormValues = {
  name: "",
  email: "",
  address: "",
  city: "",
  postalCode: "",
};

function validate(values: FormValues): Partial<Record<keyof FormValues, string>> {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (values.address.trim().length < 5)
    errors.address = "Please enter your street address.";
  if (values.city.trim().length < 2) errors.city = "Please enter your city.";
  if (values.postalCode.trim().length < 3)
    errors.postalCode = "Please enter a valid postal / ZIP code.";
  return errors;
}

function generateOrderId(): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SL-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

const inputClass =
  "w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const errorClass = "border-red-500 focus:border-red-500 focus:ring-red-100";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart, isLoaded } = useCart();
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [placing, setPlacing] = useState(false);

  const shipping = shippingCost(subtotal);
  const total = subtotal + shipping;

  function set<K extends keyof FormValues>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // Simulated order — no payment is processed.
    setPlacing(true);
    const orderId = generateOrderId();
    // Keep a receipt for the success page (order id also travels in the URL).
    try {
      sessionStorage.setItem(
        "shoplite-last-order",
        JSON.stringify({ orderId, total, itemCount: items.length, name: values.name }),
      );
    } catch {
      // sessionStorage unavailable — the URL param is enough.
    }
    clearCart();
    router.push(`/order-success?orderId=${encodeURIComponent(orderId)}`);
  }

  if (!isLoaded) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold text-zinc-900">Checkout</h1>
        <p className="mt-8 text-zinc-500">Loading your order…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-3xl font-bold text-zinc-900">
          Nothing to check out
        </h1>
        <p className="mt-2 text-zinc-500">
          Your cart is empty — add some products first.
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

  const field = (
    key: keyof FormValues,
    label: string,
    props: { type?: string; placeholder?: string; autoComplete?: string },
  ) => (
    <div>
      <label htmlFor={key} className="mb-1 block text-sm font-medium text-zinc-700">
        {label}
      </label>
      <input
        id={key}
        type={props.type ?? "text"}
        placeholder={props.placeholder}
        autoComplete={props.autoComplete}
        value={values[key]}
        onChange={(e) => set(key, e.target.value)}
        className={`${inputClass} ${errors[key] ? errorClass : ""}`}
      />
      {errors[key] && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900">Checkout</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Demo checkout — no payment is taken and no real order is placed.
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-2"
        >
          <h2 className="text-lg font-bold text-zinc-900">Shipping details</h2>
          {field("name", "Full name", { placeholder: "Jane Smith", autoComplete: "name" })}
          {field("email", "Email", {
            type: "email",
            placeholder: "jane@example.com",
            autoComplete: "email",
          })}
          {field("address", "Street address", {
            placeholder: "123 Main St, Apt 4",
            autoComplete: "street-address",
          })}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("city", "City", { placeholder: "Calgary", autoComplete: "address-level2" })}
            {field("postalCode", "Postal / ZIP code", {
              placeholder: "T2P 1J9",
              autoComplete: "postal-code",
            })}
          </div>

          <button
            type="submit"
            disabled={placing}
            className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:bg-indigo-300"
          >
            {placing ? "Placing order…" : `Place Order — ${formatPrice(total)}`}
          </button>
        </form>

        <aside className="h-fit rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-zinc-900">Order Summary</h2>
          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 text-sm">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-zinc-100">
                  <Image
                    src={item.thumbnail}
                    alt={item.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-zinc-900">
                    {item.title}
                  </span>
                  <span className="text-zinc-500">
                    {item.quantity} × {formatPrice(unitPrice(item))}
                  </span>
                </span>
                <span className="font-semibold">{formatPrice(lineTotal(item))}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm">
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
        </aside>
      </div>
    </div>
  );
}
