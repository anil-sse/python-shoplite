import { cartSubtotal, cartCount, type CartItem } from "@/lib/cart";
import { describe, expect, it } from "vitest";

const item = (over: Partial<CartItem> = {}): CartItem => ({
  id: 1,
  title: "Test product",
  price: 100,
  discountPercentage: 10,
  thumbnail: "",
  quantity: 1,
  ...over,
});

describe("cart math (lib/cart.ts)", () => {
  it("applies the discount to the subtotal", () => {
    // $100 at 10% off = $90
    expect(cartSubtotal([item()])).toBeCloseTo(90);
  });

  it("multiplies by quantity and sums lines", () => {
    expect(cartSubtotal([item({ quantity: 2 }), item({ id: 2, price: 50, discountPercentage: 0 })])).toBeCloseTo(230);
  });

  it("is zero for an empty cart", () => {
    expect(cartSubtotal([])).toBe(0);
    expect(cartCount([])).toBe(0);
  });

  it("counts total units, not distinct lines", () => {
    expect(cartCount([item({ quantity: 3 }), item({ id: 2, quantity: 2 })])).toBe(5);
  });
});
