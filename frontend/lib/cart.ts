import type { Product } from "./products";
import { discountedPrice } from "./products";

/** One line in the cart. We snapshot the fields the cart needs so the cart
 *  keeps working even if the API product later changes. */
export interface CartItem {
  id: number;
  title: string;
  price: number; // list price at time of adding
  discountPercentage: number;
  thumbnail: string;
  quantity: number;
}

export function toCartItem(product: Product, quantity = 1): CartItem {
  return {
    id: product.id,
    title: product.title,
    price: product.price,
    discountPercentage: product.discountPercentage,
    thumbnail: product.thumbnail,
    quantity,
  };
}

/** Unit price after discount. */
export function unitPrice(item: CartItem): number {
  return item.price * (1 - item.discountPercentage / 100);
}

export function lineTotal(item: CartItem): number {
  return unitPrice(item) * item.quantity;
}

/** Subtotal of the whole cart (discounted prices, before shipping/tax). */
export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + lineTotal(item), 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/** Flat shipping: free over $50, otherwise $4.99. No charge on an empty cart. */
export function shippingCost(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= 50 ? 0 : 4.99;
}

export function cartTotal(items: CartItem[]): number {
  const subtotal = cartSubtotal(items);
  return subtotal + shippingCost(subtotal);
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

// Re-exported for convenience so cart code only imports from lib/cart.
export { discountedPrice };
