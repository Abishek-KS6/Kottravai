"""SQLAlchemy models for Raw Materials, Suppliers, Purchases, and Stock Transactions."""

import enum
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Enum as SAEnum,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class TransactionType(str, enum.Enum):
    """Supported raw material stock transaction types."""

    PURCHASE = "PURCHASE"
    ADJUSTMENT = "ADJUSTMENT"


class RawMaterial(Base):
    """Raw material inventory item owned by a manufacturer."""

    __tablename__ = "raw_materials"
    __table_args__ = (
        UniqueConstraint(
            "manufacturer_id",
            "material_code",
            name="uq_raw_materials_manufacturer_code",
        ),
        CheckConstraint(
            "current_quantity >= 0",
            name="ck_raw_materials_current_quantity_non_negative",
        ),
        CheckConstraint(
            "reorder_level >= 0",
            name="ck_raw_materials_reorder_level_non_negative",
        ),
        CheckConstraint(
            "unit_cost >= 0",
            name="ck_raw_materials_unit_cost_non_negative",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    manufacturer_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    material_name: Mapped[str] = mapped_column(String(150), nullable=False)
    material_code: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    unit: Mapped[str] = mapped_column(String(30), nullable=False)
    current_quantity: Mapped[Decimal] = mapped_column(
        Numeric(12, 3),
        nullable=False,
        default=Decimal("0.000"),
        server_default="0.000",
    )
    reorder_level: Mapped[Decimal] = mapped_column(
        Numeric(12, 3),
        nullable=False,
        default=Decimal("0.000"),
        server_default="0.000",
    )
    unit_cost: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        default=Decimal("0.00"),
        server_default="0.00",
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        server_default="true",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    purchase_items: Mapped[list["MaterialPurchaseItem"]] = relationship(
        back_populates="raw_material",
    )
    stock_transactions: Mapped[list["StockTransaction"]] = relationship(
        back_populates="raw_material",
    )


class Supplier(Base):
    """Raw material supplier managed by a manufacturer."""

    __tablename__ = "suppliers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    manufacturer_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    supplier_name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    contact_person: Mapped[str | None] = mapped_column(String(120), nullable=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    phone_number: Mapped[str | None] = mapped_column(String(30), nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        server_default="true",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    purchases: Mapped[list["MaterialPurchase"]] = relationship(
        back_populates="supplier",
    )


class MaterialPurchase(Base):
    """Purchase order header for raw materials bought from a supplier."""

    __tablename__ = "material_purchases"
    __table_args__ = (
        CheckConstraint(
            "total_amount >= 0",
            name="ck_material_purchases_total_amount_non_negative",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    manufacturer_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    supplier_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("suppliers.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    purchase_reference: Mapped[str] = mapped_column(
        String(80),
        nullable=False,
        index=True,
    )
    purchase_date: Mapped[date] = mapped_column(Date, nullable=False)
    total_amount: Mapped[Decimal] = mapped_column(
        Numeric(14, 2),
        nullable=False,
        default=Decimal("0.00"),
    )
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    supplier: Mapped["Supplier"] = relationship(back_populates="purchases")
    items: Mapped[list["MaterialPurchaseItem"]] = relationship(
        back_populates="purchase",
        cascade="all, delete-orphan",
    )


class MaterialPurchaseItem(Base):
    """Line item belonging to a raw material purchase."""

    __tablename__ = "material_purchase_items"
    __table_args__ = (
        CheckConstraint(
            "quantity > 0",
            name="ck_material_purchase_items_quantity_positive",
        ),
        CheckConstraint(
            "unit_cost >= 0",
            name="ck_material_purchase_items_unit_cost_non_negative",
        ),
        CheckConstraint(
            "subtotal >= 0",
            name="ck_material_purchase_items_subtotal_non_negative",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    purchase_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("material_purchases.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    raw_material_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("raw_materials.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    quantity: Mapped[Decimal] = mapped_column(Numeric(12, 3), nullable=False)
    unit_cost: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    subtotal: Mapped[Decimal] = mapped_column(Numeric(14, 2), nullable=False)

    purchase: Mapped["MaterialPurchase"] = relationship(back_populates="items")
    raw_material: Mapped["RawMaterial"] = relationship(
        back_populates="purchase_items",
    )


class StockTransaction(Base):
    """Audit trail of raw material stock movements."""

    __tablename__ = "stock_transactions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    manufacturer_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    raw_material_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("raw_materials.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    transaction_type: Mapped[TransactionType] = mapped_column(
        SAEnum(TransactionType, name="stock_transaction_type"),
        nullable=False,
        index=True,
    )
    quantity: Mapped[Decimal] = mapped_column(Numeric(12, 3), nullable=False)
    reference: Mapped[str | None] = mapped_column(String(100), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    raw_material: Mapped["RawMaterial"] = relationship(
        back_populates="stock_transactions",
    )
