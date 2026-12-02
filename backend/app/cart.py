"""Cart maths, kept separate from the web layer so it is easy to test.

Rules (same as the Next.js Shoplite):
- Prices are discounted per line: price * (1 - discountPercentage / 100).
- Shipping is free over $50, otherwise $4.99. No charge on an empty cart.
"""

from __future__ import annotations

import random
import string

from .models import CartItem, Product

FREE_SHIPPING_OVER = 50.0
SHIPPING_FLAT = 4.99


def to_cart_item(product: Product, quantity: int = 1) -> CartItem:
    return CartItem(
        id=product.id,
        title=product.title,
        price=product.price,
        discount_percentage=product.discount_percentage,
        thumbnail=product.thumbnail,
        quantity=quantity,
    )


def unit_price(item: CartItem) -> float:
    return round(item.price * (1 - item.discount_percentage / 100), 2)


def line_total(item: CartItem) -> float:
    return round(unit_price(item) * item.quantity, 2)


def cart_subtotal(items: list[CartItem]) -> float:
    return round(sum(line_total(item) for item in items), 2)


def cart_count(items: list[CartItem]) -> int:
    return sum(item.quantity for item in items)


def shipping_cost(subtotal: float) -> float:
    if subtotal <= 0:
        return 0.0
    return 0.0 if subtotal >= FREE_SHIPPING_OVER else SHIPPING_FLAT


def cart_total(items: list[CartItem]) -> float:
    subtotal = cart_subtotal(items)
    return round(subtotal + shipping_cost(subtotal), 2)


def format_price(value: float) -> str:
    return f"${value:,.2f}"


def generate_order_id() -> str:
    """E.g. SL-4F8K2Q — short, human-readable, unique enough for a demo."""
    suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"SL-{suffix}"


def add_to_cart(items: list[CartItem], product: Product, quantity: int) -> list[CartItem]:
    """Add a product, merging with an existing line if it is already there."""
    for item in items:
        if item.id == product.id:
            item.quantity = min(99, item.quantity + quantity)
            return items
    items.append(to_cart_item(product, quantity))
    return items


def set_quantity(items: list[CartItem], product_id: int, quantity: int) -> list[CartItem]:
    if quantity <= 0:
        return [item for item in items if item.id != product_id]
    for item in items:
        if item.id == product_id:
            item.quantity = min(99, quantity)
    return items


def remove_from_cart(items: list[CartItem], product_id: int) -> list[CartItem]:
    return [item for item in items if item.id != product_id]
