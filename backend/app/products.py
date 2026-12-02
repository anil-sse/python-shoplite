"""Product data: DummyJSON API first, local fallback if it is unreachable.

The API shape matches the Next.js Shoplite (see ../shoplite/lib/products.ts):
GET /products, /products/search?q=, /products/category/:slug, /products/:id,
/products/categories. All fetches time out quickly so a dead API never hangs
the shop — the fallback list renders instead.
"""

from __future__ import annotations

import httpx

from .models import Category, Product

API_BASE = "https://dummyjson.com"
TIMEOUT = 5.0


def _normalise_categories(raw: object) -> list[Category]:
    if not isinstance(raw, list):
        return []
    cats: list[Category] = []
    for c in raw:
        if isinstance(c, str):
            cats.append(Category(slug=c, name=c))
        elif isinstance(c, dict) and "slug" in c:
            slug = str(c["slug"])
            cats.append(Category(slug=slug, name=str(c.get("name") or slug)))
    return cats


def _client() -> httpx.AsyncClient:
    # trust_env=False: ignore HTTP(S)_PROXY env vars. Some sandboxes set proxy
    # variables that httpx cannot parse, which would break every fetch even
    # though the API itself is reachable. On a normal machine this changes
    # nothing — there are no proxy vars to ignore.
    return httpx.AsyncClient(timeout=TIMEOUT, trust_env=False)


async def fetch_all_products() -> list[Product]:
    """Fetch the whole catalogue (DummyJSON has ~194 products)."""
    try:
        async with _client() as client:
            resp = await client.get(f"{API_BASE}/products", params={"limit": 200})
            resp.raise_for_status()
            return [Product.model_validate(p) for p in resp.json()["products"]]
    except Exception:
        # Any fetch failure (network, timeout, bad data, proxy misconfig)
        # falls back to the local list instead of breaking the shop.
        return list(FALLBACK_PRODUCTS)


async def fetch_product(product_id: int) -> Product | None:
    try:
        async with _client() as client:
            resp = await client.get(f"{API_BASE}/products/{product_id}")
            if resp.status_code == 404:
                return None
            resp.raise_for_status()
            return Product.model_validate(resp.json())
    except Exception:
        return next((p for p in FALLBACK_PRODUCTS if p.id == product_id), None)


async def fetch_categories() -> list[Category]:
    try:
        async with _client() as client:
            resp = await client.get(f"{API_BASE}/products/categories")
            resp.raise_for_status()
            cats = _normalise_categories(resp.json())
            return cats or fallback_categories()
    except Exception:
        return fallback_categories()


def filter_sort_products(
    products: list[Product],
    *,
    query: str = "",
    category: str = "",
    sort: str = "featured",
) -> list[Product]:
    """Search + category filter + sort, applied in Python so the listing page
    and the JSON API behave identically."""
    items = list(products)
    if category:
        items = [p for p in items if p.category == category]
    if query.strip():
        q = query.strip().lower()
        items = [
            p
            for p in items
            if q in p.title.lower()
            or q in p.description.lower()
            or q in (p.brand or "").lower()
            or any(q in tag.lower() for tag in p.tags)
        ]
    if sort == "price-asc":
        items.sort(key=lambda p: p.discounted_price)
    elif sort == "price-desc":
        items.sort(key=lambda p: p.discounted_price, reverse=True)
    elif sort == "rating":
        items.sort(key=lambda p: p.rating, reverse=True)
    return items


def paginate(
    items: list[Product], *, page: int, per_page: int
) -> tuple[list[Product], int]:
    """Return (items on this page, total pages). Page is clamped to range."""
    total_pages = max(1, (len(items) + per_page - 1) // per_page)
    page = min(max(1, page), total_pages)
    start = (page - 1) * per_page
    return items[start : start + per_page], total_pages


def fallback_categories() -> list[Category]:
    slugs = sorted({p.category for p in FALLBACK_PRODUCTS})
    return [Category(slug=s, name=s.capitalize()) for s in slugs]


# ── Local fallback (used only if dummyjson.com is unreachable) ─────────────
def _p(**kwargs: object) -> Product:
    return Product.model_validate(kwargs)


FALLBACK_PRODUCTS: list[Product] = [
    _p(
        id=1,
        title="Essence Mascara Lash Princess",
        description="A popular mascara known for its volumizing and lengthening effects. Achieve dramatic lashes with this long-lasting and cruelty-free formula.",
        category="beauty",
        price=9.99,
        discountPercentage=10.48,
        rating=2.56,
        stock=99,
        tags=["beauty", "mascara"],
        brand="Essence",
        thumbnail="https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp",
        images=["https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp"],
    ),
    _p(
        id=2,
        title="Eyeshadow Palette with Mirror",
        description="A versatile eyeshadow palette with a built-in mirror, offering a range of shades for day and night looks.",
        category="beauty",
        price=19.99,
        discountPercentage=18.19,
        rating=2.86,
        stock=34,
        tags=["beauty", "eyeshadow"],
        brand="Glamour Beauty",
        thumbnail="https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp",
        images=["https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/1.webp"],
    ),
    _p(
        id=6,
        title="Calvin Klein CK One",
        description="CK One by Calvin Klein is a classic unisex fragrance, known for its fresh and clean scent.",
        category="fragrances",
        price=49.99,
        discountPercentage=1.89,
        rating=4.37,
        stock=29,
        tags=["fragrances", "perfumes"],
        brand="Calvin Klein",
        thumbnail="https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp",
        images=["https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp"],
    ),
    _p(
        id=11,
        title="Annibale Colombo Bed",
        description="A luxurious bed frame crafted from solid wood with elegant detailing and a comfortable, supportive design.",
        category="furniture",
        price=1899.99,
        discountPercentage=8.57,
        rating=4.77,
        stock=88,
        tags=["furniture", "bed"],
        brand="Annibale Colombo",
        thumbnail="https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/thumbnail.webp",
        images=["https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp"],
    ),
    _p(
        id=16,
        title="Apple",
        description="Fresh and crisp apples, perfect for snacking or incorporating into various recipes.",
        category="groceries",
        price=1.99,
        discountPercentage=12.62,
        rating=4.19,
        stock=8,
        tags=["fruits"],
        thumbnail="https://cdn.dummyjson.com/product-images/groceries/apple/thumbnail.webp",
        images=["https://cdn.dummyjson.com/product-images/groceries/apple/1.webp"],
    ),
    _p(
        id=21,
        title="Cucumber",
        description="Crisp and hydrating cucumbers, ideal for salads, snacks, and refreshing beverages.",
        category="groceries",
        price=1.49,
        discountPercentage=16.02,
        rating=4.32,
        stock=84,
        tags=["vegetables"],
        thumbnail="https://cdn.dummyjson.com/product-images/groceries/cucumber/1.webp",
        images=["https://cdn.dummyjson.com/product-images/groceries/cucumber/1.webp"],
    ),
    _p(
        id=78,
        title="Apple iPhone 13",
        description="The iPhone 13 features a sleek design, powerful A15 Bionic chip and a stunning Super Retina XDR display.",
        category="smartphones",
        price=899.99,
        discountPercentage=12.34,
        rating=4.5,
        stock=42,
        tags=["smartphones", "apple"],
        brand="Apple",
        thumbnail="https://cdn.dummyjson.com/product-images/smartphones/apple-iphone-13/thumbnail.webp",
        images=["https://cdn.dummyjson.com/product-images/smartphones/apple-iphone-13/1.webp"],
    ),
    _p(
        id=96,
        title="Apple MacBook Pro 14 Inch Space Grey",
        description="The MacBook Pro 14-inch in Space Grey is a powerful and sleek laptop, featuring Apple's M1 Pro chip.",
        category="laptops",
        price=1999.99,
        discountPercentage=9.56,
        rating=4.86,
        stock=12,
        tags=["laptops", "apple"],
        brand="Apple",
        thumbnail="https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp",
        images=["https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp"],
    ),
]
