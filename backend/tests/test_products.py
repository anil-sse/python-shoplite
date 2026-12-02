"""Tests for product fetching, filtering and pagination.

Includes a regression test: if the HTTP client itself fails to even start
(e.g. unparsable proxy env vars), the shop must fall back to local data
instead of returning a 500.
"""

import asyncio

import httpx

from app.products import (
    FALLBACK_PRODUCTS,
    fetch_all_products,
    filter_sort_products,
    paginate,
)


def test_fetch_all_falls_back_when_client_fails(monkeypatch):
    def _boom(*args, **kwargs):
        raise httpx.InvalidURL("Invalid port: ':1]'")

    monkeypatch.setattr(httpx, "AsyncClient", _boom)
    products = asyncio.run(fetch_all_products())
    assert products == FALLBACK_PRODUCTS
    assert len(products) == 8


def test_filter_by_search_and_category():
    result = filter_sort_products(FALLBACK_PRODUCTS, query="apple")
    assert {p.id for p in result} == {16, 78, 96}
    result = filter_sort_products(FALLBACK_PRODUCTS, category="beauty")
    assert {p.id for p in result} == {1, 2}


def test_sort_price_desc_puts_most_expensive_first():
    result = filter_sort_products(FALLBACK_PRODUCTS, sort="price-desc")
    assert result[0].id == 96  # MacBook Pro, $1999.99
    assert result[-1].id == 21  # Cucumber, $1.49


def test_paginate_clamps_page():
    page_items, total_pages = paginate(FALLBACK_PRODUCTS, page=99, per_page=3)
    assert total_pages == 3
    assert len(page_items) == 2  # last page: 8 items, 3 per page
    page_items, _ = paginate(FALLBACK_PRODUCTS, page=1, per_page=3)
    assert len(page_items) == 3
