"""Create raw_materials, suppliers, material_purchases, material_purchase_items, and stock_transactions tables.

Revision ID: 0002_create_raw_material_tables
Revises: 0001_create_users_table
Create Date: 2026-12-11 12:52:00.000000
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002_create_raw_material_tables"
down_revision: Union[str, Sequence[str], None] = "0001_create_users_table"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create Phase 4 raw material management tables."""
    op.create_table(
        "raw_materials",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("manufacturer_id", sa.Integer(), nullable=False),
        sa.Column("material_name", sa.String(length=150), nullable=False),
        sa.Column("material_code", sa.String(length=60), nullable=False),
        sa.Column("category", sa.String(length=100), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("unit", sa.String(length=30), nullable=False),
        sa.Column(
            "current_quantity",
            sa.Numeric(precision=12, scale=3),
            server_default="0.000",
            nullable=False,
        ),
        sa.Column(
            "reorder_level",
            sa.Numeric(precision=12, scale=3),
            server_default="0.000",
            nullable=False,
        ),
        sa.Column(
            "unit_cost",
            sa.Numeric(precision=12, scale=2),
            server_default="0.00",
            nullable=False,
        ),
        sa.Column(
            "is_active",
            sa.Boolean(),
            server_default=sa.text("true"),
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "current_quantity >= 0",
            name="ck_raw_materials_current_quantity_non_negative",
        ),
        sa.CheckConstraint(
            "reorder_level >= 0",
            name="ck_raw_materials_reorder_level_non_negative",
        ),
        sa.CheckConstraint(
            "unit_cost >= 0",
            name="ck_raw_materials_unit_cost_non_negative",
        ),
        sa.ForeignKeyConstraint(
            ["manufacturer_id"],
            ["users.id"],
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "manufacturer_id",
            "material_code",
            name="uq_raw_materials_manufacturer_code",
        ),
    )
    op.create_index("ix_raw_materials_id", "raw_materials", ["id"], unique=False)
    op.create_index(
        "ix_raw_materials_manufacturer_id",
        "raw_materials",
        ["manufacturer_id"],
        unique=False,
    )
    op.create_index(
        "ix_raw_materials_material_code",
        "raw_materials",
        ["material_code"],
        unique=False,
    )
    op.create_index(
        "ix_raw_materials_category",
        "raw_materials",
        ["category"],
        unique=False,
    )

    op.create_table(
        "suppliers",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("manufacturer_id", sa.Integer(), nullable=False),
        sa.Column("supplier_name", sa.String(length=150), nullable=False),
        sa.Column("contact_person", sa.String(length=120), nullable=True),
        sa.Column("email", sa.String(length=255), nullable=True),
        sa.Column("phone_number", sa.String(length=30), nullable=True),
        sa.Column("address", sa.Text(), nullable=True),
        sa.Column(
            "is_active",
            sa.Boolean(),
            server_default=sa.text("true"),
            nullable=False,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["manufacturer_id"],
            ["users.id"],
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_suppliers_id", "suppliers", ["id"], unique=False)
    op.create_index(
        "ix_suppliers_manufacturer_id",
        "suppliers",
        ["manufacturer_id"],
        unique=False,
    )
    op.create_index(
        "ix_suppliers_supplier_name",
        "suppliers",
        ["supplier_name"],
        unique=False,
    )

    op.create_table(
        "material_purchases",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("manufacturer_id", sa.Integer(), nullable=False),
        sa.Column("supplier_id", sa.Integer(), nullable=False),
        sa.Column("purchase_reference", sa.String(length=80), nullable=False),
        sa.Column("purchase_date", sa.Date(), nullable=False),
        sa.Column(
            "total_amount",
            sa.Numeric(precision=14, scale=2),
            nullable=False,
        ),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "total_amount >= 0",
            name="ck_material_purchases_total_amount_non_negative",
        ),
        sa.ForeignKeyConstraint(
            ["manufacturer_id"],
            ["users.id"],
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["supplier_id"],
            ["suppliers.id"],
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_material_purchases_id",
        "material_purchases",
        ["id"],
        unique=False,
    )
    op.create_index(
        "ix_material_purchases_manufacturer_id",
        "material_purchases",
        ["manufacturer_id"],
        unique=False,
    )
    op.create_index(
        "ix_material_purchases_supplier_id",
        "material_purchases",
        ["supplier_id"],
        unique=False,
    )
    op.create_index(
        "ix_material_purchases_purchase_reference",
        "material_purchases",
        ["purchase_reference"],
        unique=False,
    )

    op.create_table(
        "material_purchase_items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("purchase_id", sa.Integer(), nullable=False),
        sa.Column("raw_material_id", sa.Integer(), nullable=False),
        sa.Column("quantity", sa.Numeric(precision=12, scale=3), nullable=False),
        sa.Column("unit_cost", sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column("subtotal", sa.Numeric(precision=14, scale=2), nullable=False),
        sa.CheckConstraint(
            "quantity > 0",
            name="ck_material_purchase_items_quantity_positive",
        ),
        sa.CheckConstraint(
            "unit_cost >= 0",
            name="ck_material_purchase_items_unit_cost_non_negative",
        ),
        sa.CheckConstraint(
            "subtotal >= 0",
            name="ck_material_purchase_items_subtotal_non_negative",
        ),
        sa.ForeignKeyConstraint(
            ["purchase_id"],
            ["material_purchases.id"],
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["raw_material_id"],
            ["raw_materials.id"],
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_material_purchase_items_id",
        "material_purchase_items",
        ["id"],
        unique=False,
    )
    op.create_index(
        "ix_material_purchase_items_purchase_id",
        "material_purchase_items",
        ["purchase_id"],
        unique=False,
    )
    op.create_index(
        "ix_material_purchase_items_raw_material_id",
        "material_purchase_items",
        ["raw_material_id"],
        unique=False,
    )

    op.create_table(
        "stock_transactions",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("manufacturer_id", sa.Integer(), nullable=False),
        sa.Column("raw_material_id", sa.Integer(), nullable=False),
        sa.Column(
            "transaction_type",
            sa.Enum("PURCHASE", "ADJUSTMENT", name="stock_transaction_type"),
            nullable=False,
        ),
        sa.Column("quantity", sa.Numeric(precision=12, scale=3), nullable=False),
        sa.Column("reference", sa.String(length=100), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["manufacturer_id"],
            ["users.id"],
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["raw_material_id"],
            ["raw_materials.id"],
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_stock_transactions_id",
        "stock_transactions",
        ["id"],
        unique=False,
    )
    op.create_index(
        "ix_stock_transactions_manufacturer_id",
        "stock_transactions",
        ["manufacturer_id"],
        unique=False,
    )
    op.create_index(
        "ix_stock_transactions_raw_material_id",
        "stock_transactions",
        ["raw_material_id"],
        unique=False,
    )
    op.create_index(
        "ix_stock_transactions_transaction_type",
        "stock_transactions",
        ["transaction_type"],
        unique=False,
    )


def downgrade() -> None:
    """Drop Phase 4 raw material management tables."""
    op.drop_index("ix_stock_transactions_transaction_type", table_name="stock_transactions")
    op.drop_index("ix_stock_transactions_raw_material_id", table_name="stock_transactions")
    op.drop_index("ix_stock_transactions_manufacturer_id", table_name="stock_transactions")
    op.drop_index("ix_stock_transactions_id", table_name="stock_transactions")
    op.drop_table("stock_transactions")

    op.drop_index("ix_material_purchase_items_raw_material_id", table_name="material_purchase_items")
    op.drop_index("ix_material_purchase_items_purchase_id", table_name="material_purchase_items")
    op.drop_index("ix_material_purchase_items_id", table_name="material_purchase_items")
    op.drop_table("material_purchase_items")

    op.drop_index("ix_material_purchases_purchase_reference", table_name="material_purchases")
    op.drop_index("ix_material_purchases_supplier_id", table_name="material_purchases")
    op.drop_index("ix_material_purchases_manufacturer_id", table_name="material_purchases")
    op.drop_index("ix_material_purchases_id", table_name="material_purchases")
    op.drop_table("material_purchases")

    op.drop_index("ix_suppliers_supplier_name", table_name="suppliers")
    op.drop_index("ix_suppliers_manufacturer_id", table_name="suppliers")
    op.drop_index("ix_suppliers_id", table_name="suppliers")
    op.drop_table("suppliers")

    op.drop_index("ix_raw_materials_category", table_name="raw_materials")
    op.drop_index("ix_raw_materials_material_code", table_name="raw_materials")
    op.drop_index("ix_raw_materials_manufacturer_id", table_name="raw_materials")
    op.drop_index("ix_raw_materials_id", table_name="raw_materials")
    op.drop_table("raw_materials")

    sa.Enum(name="stock_transaction_type").drop(op.get_bind(), checkfirst=True)
