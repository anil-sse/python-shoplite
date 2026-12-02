"""Shoplite — FastAPI storefront + JSON API.

Pages (Jinja2):  /  /products/{id}  /cart  /checkout  /order-success
API:             /api/products  /api/products/{id}  /api/categories
                 /api/cart  /api/cart/add  /api/cart/remove  /api/cart/clear
                 /api/checkout
Interactive docs: /docs  (and /redoc)

The cart lives in a signed session cookie (Starlette SessionMiddleware),
so there is no database to set up. Set SHOPLITE_SECRET_KEY in production.
"""

from __future__ import annotations

import asyncio
import os
from pathlib import Path

from fastapi import FastAPI, Form, HTTPException, Query, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import ValidationError
from starlette.middleware.sessions import SessionMiddleware

from . import cart as cart_lib
from .models import (
    AddToCartRequest,
    CartItem,
    CartSummary,
    CheckoutRequest,
    Order,
    RemoveFromCartRequest,
)
from .products import (
    fetch_all_products,
    fetch_categories,
    fetch_product,
    filter_sort_products,
    paginate,
)

BASE_DIR = Path(__file__).resolve().parent.parent
PAGE_SIZE = 12

app = FastAPI(
    title="Shoplite",
    description="A lightweight e-commerce storefront and JSON API built with FastAPI.",
    version="0.1.0",
)
app.add_middleware(
    SessionMiddleware,
    secret_key=os.environ.get("SHOPLITE_SECRET_KEY", "shoplite-dev-secret-change-me"),
)
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
templates = Jinja2Templates(directory=BASE_DIR / "templates")
templates.env.globals["format_price"] = cart_lib.format_price


# ── Cart session helpers ───────────────────────────────────────────────────
def _get_cart(request: Request) -> list[CartItem]:
    raw = request.session.get("cart", [])
    items: list[CartItem] = []
    for entry in raw:
        try:
            items.append(CartItem.model_validate(entry))
        except ValidationError:
            continue  # drop a corrupt line rather than breaking the cart
    return items


def _save_cart(request: Request, items: list[CartItem]) -> None:
    request.session["cart"] = [
        {
            "id": item.id,
            "title": item.title,
            "price": item.price,
            "discount_percentage": item.discount_percentage,
            "thumbnail": item.thumbnail,
            "quantity": item.quantity,
        }
        for item in items
    ]


def _summary(items: list[CartItem]) -> CartSummary:
    subtotal = cart_lib.cart_subtotal(items)
    shipping = cart_lib.shipping_cost(subtotal)
    return CartSummary(
        items=items,
        count=cart_lib.cart_count(items),
        subtotal=subtotal,
        shipping=shipping,
        total=round(subtotal + shipping, 2),
    )


def _base_context(request: Request, **extra: object) -> dict:
    summary = _summary(_get_cart(request))
    return {
        "request": request,
        "cart_count": summary.count,
        "cart_subtotal": summary.subtotal,
        **extra,
    }


def _place_order(request: Request, checkout: CheckoutRequest) -> Order | None:
    """Create an order from the session cart. Returns None if cart is empty."""
    items = _get_cart(request)
    if not items:
        return None
    summary = _summary(items)
    order = Order(
        order_id=cart_lib.generate_order_id(),
        name=checkout.name,
        email=checkout.email,
        item_count=summary.count,
        total=summary.total,
        items=items,
    )
    request.session["last_order"] = order.model_dump(mode="json")
    _save_cart(request, [])
    return order


# ── HTML pages ─────────────────────────────────────────────────────────────
@app.get("/", response_class=HTMLResponse)
async def home(
    request: Request,
    q: str = Query(default="", alias="q"),
    category: str = "",
    sort: str = "featured",
    page: int = Query(default=1, ge=1),
):
    all_products, categories = await asyncio.gather(
        fetch_all_products(), fetch_categories()
    )
    filtered = filter_sort_products(all_products, query=q, category=category, sort=sort)
    page_items, total_pages = paginate(filtered, page=page, per_page=PAGE_SIZE)
    return templates.TemplateResponse(
        request, "index.html",
        _base_context(
            request,
            products=page_items,
            total=len(filtered),
            categories=categories,
            q=q,
            category=category,
            sort=sort,
            page=min(page, total_pages),
            total_pages=total_pages,
        ),
    )


@app.get("/products/{product_id}", response_class=HTMLResponse)
async def product_detail(request: Request, product_id: int):
    product = await fetch_product(product_id)
    if product is None:
        return templates.TemplateResponse(
            request, "404.html", _base_context(request), status_code=404
        )
    return templates.TemplateResponse(
        request, "product.html", _base_context(request, product=product)
    )


@app.get("/cart", response_class=HTMLResponse)
async def cart_page(request: Request):
    return templates.TemplateResponse(
        request, "cart.html", _base_context(request, summary=_summary(_get_cart(request)))
    )


@app.post("/cart/add")
async def cart_add(
    request: Request, product_id: int = Form(...), quantity: int = Form(default=1)
):
    product = await fetch_product(product_id)
    if product is not None:
        _save_cart(request, cart_lib.add_to_cart(_get_cart(request), product, quantity))
    return RedirectResponse(url="/cart", status_code=303)


@app.post("/cart/update")
async def cart_update(
    request: Request, product_id: int = Form(...), quantity: int = Form(...)
):
    _save_cart(
        request, cart_lib.set_quantity(_get_cart(request), product_id, quantity)
    )
    return RedirectResponse(url="/cart", status_code=303)


@app.post("/cart/remove")
async def cart_remove(request: Request, product_id: int = Form(...)):
    _save_cart(request, cart_lib.remove_from_cart(_get_cart(request), product_id))
    return RedirectResponse(url="/cart", status_code=303)


@app.post("/cart/clear")
async def cart_clear(request: Request):
    _save_cart(request, [])
    return RedirectResponse(url="/cart", status_code=303)


@app.get("/checkout", response_class=HTMLResponse)
async def checkout_page(request: Request):
    items = _get_cart(request)
    if not items:
        return RedirectResponse(url="/cart", status_code=303)
    return templates.TemplateResponse(
        request, "checkout.html",
        _base_context(request, summary=_summary(items), errors={}, values={}),
    )


@app.post("/checkout", response_class=HTMLResponse)
async def checkout_submit(
    request: Request,
    name: str = Form(default=""),
    email: str = Form(default=""),
    address: str = Form(default=""),
    city: str = Form(default=""),
    postal_code: str = Form(default=""),
):
    items = _get_cart(request)
    if not items:
        return RedirectResponse(url="/cart", status_code=303)
    values = {
        "name": name,
        "email": email,
        "address": address,
        "city": city,
        "postal_code": postal_code,
    }
    try:
        checkout = CheckoutRequest.model_validate(values)
    except ValidationError as exc:
        errors = {".".join(str(loc) for loc in err["loc"]): err["msg"] for err in exc.errors()}
        return templates.TemplateResponse(
            request, "checkout.html",
            _base_context(request, summary=_summary(items), errors=errors, values=values),
            status_code=422,
        )
    order = _place_order(request, checkout)
    assert order is not None
    return RedirectResponse(url=f"/order-success?order_id={order.order_id}", status_code=303)


@app.get("/order-success", response_class=HTMLResponse)
async def order_success(request: Request, order_id: str = ""):
    raw = request.session.get("last_order") or {}
    order = Order.model_validate(raw) if raw.get("order_id") == order_id else None
    return templates.TemplateResponse(
        request, "order_success.html", _base_context(request, order=order, order_id=order_id)
    )


# ── JSON API ───────────────────────────────────────────────────────────────
@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.get("/api/categories")
async def api_categories():
    return await fetch_categories()


@app.get("/api/products")
async def api_products(
    q: str = "",
    category: str = "",
    sort: str = "featured",
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=12, ge=1, le=100),
):
    all_products = await fetch_all_products()
    filtered = filter_sort_products(all_products, query=q, category=category, sort=sort)
    page_items, total_pages = paginate(filtered, page=page, per_page=limit)
    return {
        "products": [p.model_dump(by_alias=True, mode="json") for p in page_items],
        "total": len(filtered),
        "page": min(page, total_pages),
        "pages": total_pages,
        "limit": limit,
    }


@app.get("/api/products/{product_id}")
async def api_product(product_id: int):
    product = await fetch_product(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product.model_dump(by_alias=True, mode="json")


@app.get("/api/cart", response_model=CartSummary)
async def api_cart(request: Request):
    return _summary(_get_cart(request))


@app.post("/api/cart/add", response_model=CartSummary)
async def api_cart_add(request: Request, body: AddToCartRequest):
    product = await fetch_product(body.product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    items = cart_lib.add_to_cart(_get_cart(request), product, body.quantity)
    _save_cart(request, items)
    return _summary(items)


@app.post("/api/cart/remove", response_model=CartSummary)
async def api_cart_remove(request: Request, body: RemoveFromCartRequest):
    items = cart_lib.remove_from_cart(_get_cart(request), body.product_id)
    _save_cart(request, items)
    return _summary(items)


@app.post("/api/cart/clear", response_model=CartSummary)
async def api_cart_clear(request: Request):
    _save_cart(request, [])
    return _summary([])


@app.post("/api/checkout", response_model=Order)
async def api_checkout(request: Request, body: CheckoutRequest):
    order = _place_order(request, body)
    if order is None:
        raise HTTPException(status_code=400, detail="Cart is empty")
    return order
