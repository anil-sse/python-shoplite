# Shoplite — Monorepo

A lightweight, complete e-commerce storefront: a FastAPI backend with a JSON
API, plus a React / Next.js frontend that consumes it. No database, no auth,
no real payments — products come from the public
[DummyJSON](https://dummyjson.com/products) API (via the backend), with a
small local fallback list so the shop still renders if the API is down.

## Layout

```
backend/    FastAPI app — shop pages (Jinja2) + JSON API + tests
frontend/   React / Next.js frontend — fetches products from the backend API
```

## Running both sides together

Start the backend first (terminal 1), then the frontend (terminal 2).
Both must be running for the React shop at http://localhost:3000 to load
products from the API.

```bash
# Terminal 1 — backend on http://localhost:8000
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

```bash
# Terminal 2 — frontend on http://localhost:3000
cd frontend
npm install
cp .env.example .env.local       # optional; defaults to http://localhost:8000
npm run dev
```

The frontend talks to the backend at `NEXT_PUBLIC_API_URL`
(default `http://localhost:8000`, see `frontend/.env.example`). If the
backend is down, the frontend falls back to its small local product list.

## Backend (FastAPI)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload    # http://localhost:8000
```

- Shop: http://localhost:8000
- Interactive API docs: http://localhost:8000/docs (also `/redoc`)
- Tests: `cd backend && pytest`

See [backend/README.md](backend/README.md) for the full feature list, API
endpoints, data source, project structure and customizing notes.

## Frontend (React / Next.js)

See [frontend/README.md](frontend/README.md). It fetches products from the
backend JSON API (`lib/products.ts`):

- `GET /api/products` (`q`, `category`, `sort`, `page`, `limit` — the
  frontend pages through it, since the API caps `limit` at 100)
- `GET /api/products/{id}`, `GET /api/categories`

The cart and checkout in the frontend stay local (React context +
`localStorage`); the backend's `GET /api/cart`, `POST /api/cart/add`,
`POST /api/cart/remove`, `POST /api/cart/clear` and `POST /api/checkout`
endpoints are used by the backend's own Jinja pages.

The backend also serves its own shop pages at http://localhost:8000, so
either frontend works on its own.

## Tech stack

- **Backend:** FastAPI, Pydantic v2, Jinja2, httpx, pytest (Python 3.11+)
- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4 (Node.js 18.18+)
- **Data:** DummyJSON products API, with a local fallback list in
  `backend/app/products.py`
