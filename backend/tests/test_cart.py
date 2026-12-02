"""Unit tests for the cart maths in app/cart.py. No network, no web server."""

from app.cart import (
    add_to_cart,
    cart_count,
    cart_subtotal,
    cart_total,
    generate_order_id,
    line_total,
    remove_from_cart,
    set_quantity,
    shipping_cost,
    unit_price,
)
from app.models import CartItem
from app.products import FALLBACK_PRODUCTS


def _item(**overrides):
    data = {
        "id": 1,
        "title": "Test",
        "price": 100.0,
        "discount_percentage": 10.0,
        "thumbnail": "",
        "quantity": 1,
    }
    data.update(overrides)
    return CartItem.model_validate(data)


def test_unit_price_applies_discount():
    assert unit_price(_item(price=100, discount_percentage=10)) == 90.0


def test_line_total_multiplies_by_quantity():
    assert line_total(_item(price=100, discount_percentage=10, quantity=3)) == 270.0


def test_subtotal_and_count_sum_lines():
    items = [_item(price=10, discount_percentage=0, quantity=2), _item(id=2, price=5, discount_percentage=0, quantity=1)]
    assert cart_subtotal(items) == 25.0
    assert cart_count(items) == 3


def test_shipping_free_over_50_else_499():
    assert shipping_cost(0) == 0
    assert shipping_cost(49.99) == 4.99
    assert shipping_cost(50) == 0
    assert shipping_cost(200) == 0


def test_cart_total_includes_shipping():
    assert cart_total([_item(price=10, discount_percentage=0, quantity=1)]) == 14.99
    assert cart_total([_item(price=100, discount_percentage=0, quantity=1)]) == 100.0
    assert cart_total([]) == 0


def test_add_merges_same_product():
    product = FALLBACK_PRODUCTS[0]
    items = add_to_cart([], product, 1)
    items = add_to_cart(items, product, 2)
    assert len(items) == 1
    assert items[0].quantity == 3


def test_set_quantity_and_remove():
    items = [_item(quantity=2)]
    assert set_quantity(items, 1, 5)[0].quantity == 5
    assert set_quantity(items, 1, 0) == []
    assert remove_from_cart([_item()], 1) == []


def test_order_id_format():
    order_id = generate_order_id()
    assert order_id.startswith("SL-")
    assert len(order_id) == 9
