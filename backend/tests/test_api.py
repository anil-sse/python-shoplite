"""Smoke tests for the FastAPI pages and JSON API.

The product API is monkeypatched to the local fallback list, so these tests
do not need network access. TestClient keeps cookies, so the session cart
works exactly like a real browser session.
"""

from unittest.mock import AsyncMock

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.products import FALLBACK_PRODUCTS


@pytest.fixture()
def client(monkeypatch):
    async def _all():
        return list(FALLBACK_PRODUCTS)

    async def _one(product_id: int):
        return next((p for p in FALLBACK_PRODUCTS if p.id == product_id), None)

    async def _cats():
        from app.products import fallback_categories

        return fallback_categories()

    monkeypatch.setattr("app.main.fetch_all_products", _all)
    monkeypatch.setattr("app.main.fetch_product", _one)
    monkeypatch.setattr("app.main.fetch_categories", _cats)
    with TestClient(app) as c:
        yield c


def test_home_page_lists_fallback_products(client):
    resp = client.get("/")
    assert resp.status_code == 200
    assert "Essence Mascara" in resp.text
    assert "Shoplite" in resp.text


def test_home_search_filters(client):
    resp = client.get("/", params={"q": "iphone"})
    assert resp.status_code == 200
    assert "iPhone 13" in resp.text
    assert "Essence Mascara" not in resp.text


def test_home_sort_price_desc(client):
    resp = client.get("/", params={"sort": "price-desc"})
    assert resp.status_code == 200
    assert resp.text.index("MacBook") < resp.text.index("Cucumber")


def test_product_detail_page(client):
    resp = client.get("/products/1")
    assert resp.status_code == 200
    assert "Essence Mascara" in resp.text


def test_product_detail_404(client):
    resp = client.get("/products/99999")
    assert resp.status_code == 404


def test_api_products(client):
    resp = client.get("/api/products")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == len(FALLBACK_PRODUCTS)
    assert data["products"][0]["title"]


def test_api_products_search_and_pagination(client):
    resp = client.get("/api/products", params={"q": "apple", "page": 1, "limit": 2})
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 3  # Apple, iPhone 13, MacBook Pro
    assert len(data["products"]) == 2
    assert data["pages"] == 2


def test_api_product_detail_and_404(client):
    assert client.get("/api/products/1").status_code == 200
    assert client.get("/api/products/1").json()["title"] == "Essence Mascara Lash Princess"
    assert client.get("/api/products/99999").status_code == 404


def test_api_categories(client):
    resp = client.get("/api/categories")
    assert resp.status_code == 200
    assert any(c["slug"] == "beauty" for c in resp.json())


def test_docs_available(client):
    resp = client.get("/docs")
    assert resp.status_code == 200


def test_cart_flow_and_checkout(client):
    assert client.get("/api/cart").json()["count"] == 0
    added = client.post("/api/cart/add", json={"product_id": 1, "quantity": 2})
    assert added.status_code == 200
    assert added.json()["count"] == 2
    assert added.json()["subtotal"] > 0

    cart_page = client.get("/cart")
    assert cart_page.status_code == 200
    assert "Essence Mascara" in cart_page.text

    order = client.post(
        "/api/checkout",
        json={
            "name": "Anil Kumar",
            "email": "anil@example.com",
            "address": "123 Test Street",
            "city": "Calgary",
            "postal_code": "T3K 5E5",
        },
    )
    assert order.status_code == 200
    assert order.json()["order_id"].startswith("SL-")
    assert order.json()["item_count"] == 2
    assert client.get("/api/cart").json()["count"] == 0  # cart cleared


def test_checkout_rejects_bad_email(client):
    client.post("/api/cart/add", json={"product_id": 1, "quantity": 1})
    resp = client.post(
        "/api/checkout",
        json={
            "name": "Anil",
            "email": "not-an-email",
            "address": "123 Test Street",
            "city": "Calgary",
            "postal_code": "T3K 5E5",
        },
    )
    assert resp.status_code == 422


def test_checkout_empty_cart_rejected(client):
    resp = client.post(
        "/api/checkout",
        json={
            "name": "Anil",
            "email": "anil@example.com",
            "address": "123 Test Street",
            "city": "Calgary",
            "postal_code": "T3K 5E5",
        },
    )
    assert resp.status_code == 400
