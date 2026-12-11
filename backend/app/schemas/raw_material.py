"""Pydantic schemas for Raw Materials, Suppliers, Purchases, and Stock Transactions."""

from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models.raw_material import TransactionType


class RawMaterialCreate(BaseModel):
    """Request payload for creating a raw material."""

    material_name: str = Field(..., min_length=2, max_length=150)
    material_code: str = Field(..., min_length=1, max_length=60)
    category: str = Field(..., min_length=2, max_length=100)
    description: str | None = Field(default=None, max_length=1000)
    unit: str = Field(..., min_length=1, max_length=30)
    current_quantity: Decimal = Field(default=Decimal("0.000"), ge=0)
    reorder_level: Decimal = Field(default=Decimal("0.000"), ge=0)
    unit_cost: Decimal = Field(default=Decimal("0.00"), ge=0)

    @field_validator("material_name", "material_code", "category", "unit")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        """Trim surrounding whitespace and reject blank strings."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class RawMaterialUpdate(BaseModel):
    """Request payload for updating a raw material."""

    material_name: str | None = Field(default=None, min_length=2, max_length=150)
    category: str | None = Field(default=None, min_length=2, max_length=100)
    description: str | None = Field(default=None, max_length=1000)
    unit: str | None = Field(default=None, min_length=1, max_length=30)
    reorder_level: Decimal | None = Field(default=None, ge=0)
    unit_cost: Decimal | None = Field(default=None, ge=0)
    is_active: bool | None = None


class RawMaterialResponse(BaseModel):
    """Serialized raw material response."""

    id: int
    manufacturer_id: int
    material_name: str
    material_code: str
    category: str
    description: str | None
    unit: str
    current_quantity: Decimal
    reorder_level: Decimal
    unit_cost: Decimal
    is_active: bool
    is_low_stock: bool = False
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StockAdjustmentCreate(BaseModel):
    """Request payload for manual stock adjustment."""

    quantity: Decimal = Field(..., description="Positive to add, negative to deduct")
    reference: str | None = Field(default=None, max_length=100)
    notes: str | None = Field(default=None, max_length=500)

    @field_validator("quantity")
    @classmethod
    def quantity_must_be_non_zero(cls, value: Decimal) -> Decimal:
        """Reject zero-quantity stock adjustments."""
        if value == 0:
            raise ValueError("Adjustment quantity must be non-zero.")
        return value


class StockTransactionResponse(BaseModel):
    """Serialized stock transaction record."""

    id: int
    manufacturer_id: int
    raw_material_id: int
    raw_material_name: str | None = None
    raw_material_code: str | None = None
    transaction_type: TransactionType
    quantity: Decimal
    reference: str | None
    notes: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SupplierCreate(BaseModel):
    """Request payload for creating a supplier."""

    supplier_name: str = Field(..., min_length=2, max_length=150)
    contact_person: str | None = Field(default=None, max_length=120)
    email: EmailStr | None = None
    phone_number: str | None = Field(default=None, max_length=30)
    address: str | None = Field(default=None, max_length=500)

    @field_validator("supplier_name")
    @classmethod
    def strip_supplier_name(cls, value: str) -> str:
        """Trim surrounding whitespace and reject blank supplier names."""
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Supplier name must be at least 2 characters.")
        return cleaned


class SupplierUpdate(BaseModel):
    """Request payload for updating a supplier."""

    supplier_name: str | None = Field(default=None, min_length=2, max_length=150)
    contact_person: str | None = Field(default=None, max_length=120)
    email: EmailStr | None = None
    phone_number: str | None = Field(default=None, max_length=30)
    address: str | None = Field(default=None, max_length=500)
    is_active: bool | None = None


class SupplierResponse(BaseModel):
    """Serialized supplier response."""

    id: int
    manufacturer_id: int
    supplier_name: str
    contact_person: str | None
    email: str | None
    phone_number: str | None
    address: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MaterialPurchaseItemCreate(BaseModel):
    """Line item for recording a raw material purchase."""

    raw_material_id: int = Field(..., gt=0)
    quantity: Decimal = Field(..., gt=0)
    unit_cost: Decimal = Field(..., ge=0)


class MaterialPurchaseCreate(BaseModel):
    """Request payload for recording a multi-item purchase from a supplier."""

    supplier_id: int = Field(..., gt=0)
    purchase_reference: str = Field(..., min_length=2, max_length=80)
    purchase_date: date
    notes: str | None = Field(default=None, max_length=1000)
    items: list[MaterialPurchaseItemCreate] = Field(..., min_length=1)

    @field_validator("purchase_reference")
    @classmethod
    def strip_reference(cls, value: str) -> str:
        """Trim surrounding whitespace from purchase reference."""
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Purchase reference must be at least 2 characters.")
        return cleaned


class MaterialPurchaseItemResponse(BaseModel):
    """Serialized purchase line item."""

    id: int
    raw_material_id: int
    raw_material_name: str | None = None
    raw_material_code: str | None = None
    unit: str | None = None
    quantity: Decimal
    unit_cost: Decimal
    subtotal: Decimal

    model_config = ConfigDict(from_attributes=True)


class MaterialPurchaseResponse(BaseModel):
    """Serialized purchase order with items."""

    id: int
    manufacturer_id: int
    supplier_id: int
    supplier_name: str | None = None
    purchase_reference: str
    purchase_date: date
    total_amount: Decimal
    notes: str | None
    created_at: datetime
    items: list[MaterialPurchaseItemResponse]

    model_config = ConfigDict(from_attributes=True)
