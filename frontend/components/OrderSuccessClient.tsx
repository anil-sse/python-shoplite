"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/cart";

/**
 * Reads the receipt the checkout page saved to sessionStorage and shows the
 * order total / item count. Renders nothing if the receipt is missing
 * (e.g. the page was opened directly) — the order id in the URL is the
 * source of truth.
 */
export default function OrderSuccessClient() {
  const [receipt, setReceipt] = useState<{
    orderId: string;
    total: number;
    itemCount: number;
    name: string;
  } | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("shoplite-last-order");
      if (raw) {
        setReceipt(JSON.parse(raw));
        sessionStorage.removeItem("shoplite-last-order");
      }
    } catch {
      // No receipt available — nothing to show.
    }
  }, []);

  if (!receipt) return null;

  return (
    <div className="mx-auto mt-4 max-w-md rounded-xl border border-zinc-200 bg-white p-5 text-left text-sm shadow-sm">
      <dl className="space-y-2">
        <div className="flex justify-between">
          <dt className="text-zinc-500">Placed by</dt>
          <dd className="font-medium text-zinc-900">{receipt.name}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-500">Items</dt>
          <dd className="font-medium text-zinc-900">{receipt.itemCount}</dd>
        </div>
        <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-bold">
          <dt>Total paid (demo)</dt>
          <dd>{formatPrice(receipt.total)}</dd>
        </div>
      </dl>
    </div>
  );
}
