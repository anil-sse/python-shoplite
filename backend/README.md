# Shoplite (Python / FastAPI)

A lightweight, complete e-commerce storefront built with **FastAPI + Jinja2 + Pydantic**. No database, no auth, no real payments — products come from the public [DummyJSON](https://dummyjson.com/products) API, with a small local fallback list so the shop still renders if the API is down.

It has both a shop website and a JSON API: the pages are server-rendered HTML, and the same cart/checkout logic is exposed as REST endpoints with interactive docs.

## How to run

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload    # http://localhost:8000
```

- Shop: http://localhost:8000
- Interactive API docs: http://localhost:8000/docs (also `/redoc`)
- Tests: `pytest`

Requires Python 3.11+.

## Features

| Area | What it does |
|---|---|
| Home `/` | Product grid (image, title, price, rating, category). Search box, category filter, sort by price ↑↓ and rating, pagination (12 per page), empty state. |
| Product detail `/products/{id}` | Image gallery, title, description, discounted + list price, rating, stock, category, tags, quantity selector, Add to Cart. |
| Cart `/cart` | Session cart: add, remove, update quantity, clear. Header shows item count + subtotal. Line totals, subtotal, shipping and total. |
| Checkout `/checkout` | Form for name, email, address, city, postal code with server-side validation (Pydantic), order summary. Place Order is simulated (no payment). |
| Order success `/order-success?order_id=…` | Thank-you page showing the generated order id and a receipt. The cart is cleared on order placement. |
| JSON API `/api/…` | `GET /api/products` (query: `q`, `category`, `sort`, `page`, `limit`), `GET /api/products/{id}`, `GET /api/categories`, `GET /api/cart`, `POST /api/cart/add`, `POST /api/cart/remove`, `POST /api/cart/clear`, `POST /api/checkout`. |

## Tech stack

- **FastAPI** — async web framework; routes, validation and OpenAPI docs.
- **Pydantic v2** — `Product`, `CartItem`, `CheckoutRequest`, `Order` models; request bodies are validated automatically and bad input returns 422.
- **Jinja2** — server-rendered HTML templates in `templates/`.
- **httpx** — async HTTP client for the DummyJSON API.
- **Starlette sessions** — the cart lives in a signed session cookie, so there is no database to set up. Set `SHOPLITE_SECRET_KEY` in production.
- **pytest + FastAPI TestClient** — tests for cart maths and for the pages/API.

## Data source

- Primary: `https://dummyjson.com/products` — list, search, category, detail, categories. Fetched with `httpx` and a 5-second timeout (`app/products.py`).
- Fallback: 8 products + derived categories hard-coded in `app/products.py`, used automatically when the API is unreachable. If the API is down, the listing still renders from this list.
- Images are served from `cdn.dummyjson.com`.

## Project structure

```
app/
  main.py       FastAPI app: HTML page routes + JSON API routes, session cart
  models.py     Pydantic models: Product, CartItem, CartSummary, CheckoutRequest, Order
  products.py   DummyJSON fetchers, search/filter/sort/pagination, offline fallback
  cart.py       Cart maths: unit/line/subtotal, shipping, totals, order ids
templates/      Jinja2 pages: base, index, product, cart, checkout, order_success
static/css/     Small hand-written stylesheet (no frontend framework)
tests/          pytest: test_cart.py (maths), test_api.py (pages + API via TestClient)
```

## Customizing

- **Different routes**: change the `@app.get(...)` / `@app.post(...)` paths in `app/main.py` and the matching links in `templates/`.
- **Server-side vs in-memory filtering**: `filter_sort_products()` and `paginate()` in `app/products.py` are where search, category, sort and paging happen — the listing page and `/api/products` share them.
- **Fixed page size**: `PAGE_SIZE = 12` in `app/main.py`.
- **Different order-id format**: change `generate_order_id()` in `app/cart.py`.
- **Prices without discount**: use `product.price` instead of `discounted_price` in the templates and `app/cart.py`.
- **Shipping rule** (free over $50, else $4.99) lives in `shipping_cost()` in `app/cart.py`.
- **Session secret**: set the `SHOPLITE_SECRET_KEY` environment variable; the default is for local development only.
