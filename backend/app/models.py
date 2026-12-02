"""Pydantic models for Shoplite.

These are the shapes of the data that flows through the app: products from
the DummyJSON API, cart lines, the checkout form, and completed orders.
FastAPI uses them for validation and for the interactive docs at /docs.
"""

from __future__ import annotations

from pydantic import BaseModel, computed_field, EmailStr, Field


class Product(BaseModel):
    """A product as returned by https://dummyjson.com/products."""

    id: int
    title: str
    description: str
    category: str
    price: float
    discount_percentage: float = Field(default=0, alias="discountPercentage")
    rating: float = 0
    stock: int = 0
    tags: list[str] = []
    brand: str | None = None
    thumbnail: str = ""
    images: list[str] = []

    model_config = {"populate_by_name": True}

    @computed_field  # type: ignore[prop-decorator]
    @property
    def discounted_price(self) -> float:
        """Price after the product's percentage discount."""
        return round(self.price * (1 - self.discount_percentage / 100), 2)


class Category(BaseModel):
    slug: str
    name: str


class CartItem(BaseModel):
    """One line in the cart. Price/discount are snapshotted when the item is
    added, so the cart keeps working even if the product later changes."""

    id: int
    title: str
    price: float
    discount_percentage: float = 0
    thumbnail: str = ""
    quantity: int = Field(default=1, ge=1, le=99)

    @computed_field  # type: ignore[prop-decorator]
    @property
    def unit_price(self) -> float:
        return round(self.price * (1 - self.discount_percentage / 100), 2)

    @computed_field  # type: ignore[prop-decorator]
    @property
    def line_total(self) -> float:
        return round(self.unit_price * self.quantity, 2)


class CartSummary(BaseModel):
    items: list[CartItem] = []
    count: int = 0
    subtotal: float = 0
    shipping: float = 0
    total: float = 0


class AddToCartRequest(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1, le=99)


class RemoveFromCartRequest(BaseModel):
    product_id: int


class CheckoutRequest(BaseModel):
    """Validated on every checkout — HTML form and JSON API alike."""

    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    address: str = Field(min_length=5, max_length=200)
    city: str = Field(min_length=2, max_length=100)
    postal_code: str = Field(min_length=3, max_length=20)


class Order(BaseModel):
    order_id: str
    name: str
    email: str
    item_count: int
    total: float
    items: list[CartItem] = []
