"""Business logic for Raw Materials, Suppliers, Purchases, and Stock Transactions."""

from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.raw_material import (
    MaterialPurchase,
    MaterialPurchaseItem,
    RawMaterial,
    StockTransaction,
    Supplier,
    TransactionType,
)
from app.schemas.raw_material import (
    MaterialPurchaseCreate,
    MaterialPurchaseItemResponse,
    MaterialPurchaseResponse,
    RawMaterialCreate,
    RawMaterialResponse,
    RawMaterialUpdate,
    StockAdjustmentCreate,
    StockTransactionResponse,
    SupplierCreate,
    SupplierUpdate,
)


def _to_raw_material_response(material: RawMaterial) -> RawMaterialResponse:
    """Convert RawMaterial ORM instance to response schema with low-stock flag."""
    resp = RawMaterialResponse.model_validate(material)
    resp.is_low_stock = material.is_active and (
        material.current_quantity <= material.reorder_level
    )
    return resp


def list_raw_materials(
    db: Session,
    manufacturer_id: int,
    include_inactive: bool = False,
) -> list[RawMaterialResponse]:
    """List raw materials owned by the manufacturer."""
    stmt = select(RawMaterial).where(RawMaterial.manufacturer_id == manufacturer_id)
    if not include_inactive:
        stmt = stmt.where(RawMaterial.is_active.is_(True))
    stmt = stmt.order_by(RawMaterial.material_name.asc())
    materials = list(db.scalars(stmt).all())
    return [_to_raw_material_response(m) for m in materials]


def get_raw_material_or_404(
    db: Session,
    manufacturer_id: int,
    material_id: int,
) -> RawMaterial:
    """Fetch a raw material owned by the manufacturer or raise 404."""
    material = db.scalar(
        select(RawMaterial).where(
            RawMaterial.id == material_id,
            RawMaterial.manufacturer_id == manufacturer_id,
        )
    )
    if material is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Raw material not found.",
        )
    return material


def create_raw_material(
    db: Session,
    manufacturer_id: int,
    payload: RawMaterialCreate,
) -> RawMaterialResponse:
    """Create a new raw material and initial stock transaction if quantity > 0."""
    normalized_code = payload.material_code.strip().upper()
    existing = db.scalar(
        select(RawMaterial).where(
            RawMaterial.manufacturer_id == manufacturer_id,
            RawMaterial.material_code == normalized_code,
        )
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Material code '{normalized_code}' already exists.",
        )

    material = RawMaterial(
        manufacturer_id=manufacturer_id,
        material_name=payload.material_name,
        material_code=normalized_code,
        category=payload.category,
        description=payload.description,
        unit=payload.unit,
        current_quantity=payload.current_quantity,
        reorder_level=payload.reorder_level,
        unit_cost=payload.unit_cost,
        is_active=True,
    )
    db.add(material)
    db.flush()

    if payload.current_quantity > 0:
        db.add(
            StockTransaction(
                manufacturer_id=manufacturer_id,
                raw_material_id=material.id,
                transaction_type=TransactionType.ADJUSTMENT,
                quantity=payload.current_quantity,
                reference="INITIAL_STOCK",
                notes="Opening balance recorded on material creation.",
            )
        )

    db.commit()
    db.refresh(material)
    return _to_raw_material_response(material)


def update_raw_material(
    db: Session,
    manufacturer_id: int,
    material_id: int,
    payload: RawMaterialUpdate,
) -> RawMaterialResponse:
    """Update raw material metadata and thresholds."""
    material = get_raw_material_or_404(db, manufacturer_id, material_id)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(material, field, value)
    db.commit()
    db.refresh(material)
    return _to_raw_material_response(material)


def deactivate_raw_material(
    db: Session,
    manufacturer_id: int,
    material_id: int,
) -> RawMaterialResponse:
    """Soft-deactivate a raw material."""
    material = get_raw_material_or_404(db, manufacturer_id, material_id)
    material.is_active = False
    db.commit()
    db.refresh(material)
    return _to_raw_material_response(material)


def adjust_raw_material_stock(
    db: Session,
    manufacturer_id: int,
    material_id: int,
    payload: StockAdjustmentCreate,
) -> RawMaterialResponse:
    """Adjust raw material stock while preventing negative resulting quantities."""
    material = get_raw_material_or_404(db, manufacturer_id, material_id)
    if not material.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot adjust stock for an inactive raw material.",
        )

    new_quantity = material.current_quantity + payload.quantity
    if new_quantity < Decimal("0"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Adjustment would result in negative stock quantity.",
        )

    material.current_quantity = new_quantity
    db.add(
        StockTransaction(
            manufacturer_id=manufacturer_id,
            raw_material_id=material.id,
            transaction_type=TransactionType.ADJUSTMENT,
            quantity=payload.quantity,
            reference=payload.reference or "MANUAL_ADJUSTMENT",
            notes=payload.notes,
        )
    )
    db.commit()
    db.refresh(material)
    return _to_raw_material_response(material)


def list_suppliers(
    db: Session,
    manufacturer_id: int,
    include_inactive: bool = False,
) -> list[Supplier]:
    """List suppliers owned by the manufacturer."""
    stmt = select(Supplier).where(Supplier.manufacturer_id == manufacturer_id)
    if not include_inactive:
        stmt = stmt.where(Supplier.is_active.is_(True))
    stmt = stmt.order_by(Supplier.supplier_name.asc())
    return list(db.scalars(stmt).all())


def get_supplier_or_404(
    db: Session,
    manufacturer_id: int,
    supplier_id: int,
) -> Supplier:
    """Fetch a supplier owned by the manufacturer or raise 404."""
    supplier = db.scalar(
        select(Supplier).where(
            Supplier.id == supplier_id,
            Supplier.manufacturer_id == manufacturer_id,
        )
    )
    if supplier is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found.",
        )
    return supplier


def create_supplier(
    db: Session,
    manufacturer_id: int,
    payload: SupplierCreate,
) -> Supplier:
    """Create a new supplier for the manufacturer."""
    supplier = Supplier(
        manufacturer_id=manufacturer_id,
        supplier_name=payload.supplier_name,
        contact_person=payload.contact_person,
        email=str(payload.email).strip().lower() if payload.email else None,
        phone_number=payload.phone_number,
        address=payload.address,
        is_active=True,
    )
    db.add(supplier)
    db.commit()
    db.refresh(supplier)
    return supplier


def update_supplier(
    db: Session,
    manufacturer_id: int,
    supplier_id: int,
    payload: SupplierUpdate,
) -> Supplier:
    """Update supplier details."""
    supplier = get_supplier_or_404(db, manufacturer_id, supplier_id)
    updates = payload.model_dump(exclude_unset=True)
    if "email" in updates and updates["email"] is not None:
        updates["email"] = str(updates["email"]).strip().lower()
    for field, value in updates.items():
        setattr(supplier, field, value)
    db.commit()
    db.refresh(supplier)
    return supplier


def deactivate_supplier(
    db: Session,
    manufacturer_id: int,
    supplier_id: int,
) -> Supplier:
    """Soft-deactivate a supplier."""
    supplier = get_supplier_or_404(db, manufacturer_id, supplier_id)
    supplier.is_active = False
    db.commit()
    db.refresh(supplier)
    return supplier


def _to_purchase_response(purchase: MaterialPurchase) -> MaterialPurchaseResponse:
    """Serialize MaterialPurchase with supplier and item material details."""
    return MaterialPurchaseResponse(
        id=purchase.id,
        manufacturer_id=purchase.manufacturer_id,
        supplier_id=purchase.supplier_id,
        supplier_name=purchase.supplier.supplier_name if purchase.supplier else None,
        purchase_reference=purchase.purchase_reference,
        purchase_date=purchase.purchase_date,
        total_amount=purchase.total_amount,
        notes=purchase.notes,
        created_at=purchase.created_at,
        items=[
            MaterialPurchaseItemResponse(
                id=item.id,
                raw_material_id=item.raw_material_id,
                raw_material_name=(
                    item.raw_material.material_name if item.raw_material else None
                ),
                raw_material_code=(
                    item.raw_material.material_code if item.raw_material else None
                ),
                unit=item.raw_material.unit if item.raw_material else None,
                quantity=item.quantity,
                unit_cost=item.unit_cost,
                subtotal=item.subtotal,
            )
            for item in purchase.items
        ],
    )


def record_purchase(
    db: Session,
    manufacturer_id: int,
    payload: MaterialPurchaseCreate,
) -> MaterialPurchaseResponse:
    """Record a multi-item purchase, update stock levels, and log transactions."""
    supplier = get_supplier_or_404(db, manufacturer_id, payload.supplier_id)
    if not supplier.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot record purchase for an inactive supplier.",
        )

    material_ids = [item.raw_material_id for item in payload.items]
    materials = list(
        db.scalars(
            select(RawMaterial).where(
                RawMaterial.id.in_(material_ids),
                RawMaterial.manufacturer_id == manufacturer_id,
            )
        ).all()
    )
    material_map = {m.id: m for m in materials}

    for item in payload.items:
        material = material_map.get(item.raw_material_id)
        if material is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Raw material ID {item.raw_material_id} not found.",
            )
        if not material.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Raw material '{material.material_name}' is inactive.",
            )

    purchase = MaterialPurchase(
        manufacturer_id=manufacturer_id,
        supplier_id=supplier.id,
        purchase_reference=payload.purchase_reference,
        purchase_date=payload.purchase_date,
        total_amount=Decimal("0.00"),
        notes=payload.notes,
    )
    db.add(purchase)
    db.flush()

    total_amount = Decimal("0.00")
    for item in payload.items:
        material = material_map[item.raw_material_id]
        subtotal = (item.quantity * item.unit_cost).quantize(Decimal("0.01"))
        total_amount += subtotal

        db.add(
            MaterialPurchaseItem(
                purchase_id=purchase.id,
                raw_material_id=material.id,
                quantity=item.quantity,
                unit_cost=item.unit_cost,
                subtotal=subtotal,
            )
        )

        material.current_quantity = material.current_quantity + item.quantity
        material.unit_cost = item.unit_cost

        db.add(
            StockTransaction(
                manufacturer_id=manufacturer_id,
                raw_material_id=material.id,
                transaction_type=TransactionType.PURCHASE,
                quantity=item.quantity,
                reference=payload.purchase_reference,
                notes=f"Purchased from {supplier.supplier_name}",
            )
        )

    purchase.total_amount = total_amount
    db.commit()

    saved_purchase = db.scalar(
        select(MaterialPurchase)
        .options(
            selectinload(MaterialPurchase.supplier),
            selectinload(MaterialPurchase.items).selectinload(
                MaterialPurchaseItem.raw_material
            ),
        )
        .where(MaterialPurchase.id == purchase.id)
    )
    assert saved_purchase is not None
    return _to_purchase_response(saved_purchase)


def list_purchases(
    db: Session,
    manufacturer_id: int,
) -> list[MaterialPurchaseResponse]:
    """List purchase orders for the manufacturer ordered newest first."""
    purchases = list(
        db.scalars(
            select(MaterialPurchase)
            .options(
                selectinload(MaterialPurchase.supplier),
                selectinload(MaterialPurchase.items).selectinload(
                    MaterialPurchaseItem.raw_material
                ),
            )
            .where(MaterialPurchase.manufacturer_id == manufacturer_id)
            .order_by(MaterialPurchase.purchase_date.desc(), MaterialPurchase.id.desc())
        ).all()
    )
    return [_to_purchase_response(p) for p in purchases]


def list_stock_transactions(
    db: Session,
    manufacturer_id: int,
    limit: int = 50,
) -> list[StockTransactionResponse]:
    """List recent stock transactions for the manufacturer."""
    transactions = list(
        db.scalars(
            select(StockTransaction)
            .options(selectinload(StockTransaction.raw_material))
            .where(StockTransaction.manufacturer_id == manufacturer_id)
            .order_by(StockTransaction.created_at.desc(), StockTransaction.id.desc())
            .limit(limit)
        ).all()
    )
    return [
        StockTransactionResponse(
            id=tx.id,
            manufacturer_id=tx.manufacturer_id,
            raw_material_id=tx.raw_material_id,
            raw_material_name=(
                tx.raw_material.material_name if tx.raw_material else None
            ),
            raw_material_code=(
                tx.raw_material.material_code if tx.raw_material else None
            ),
            transaction_type=tx.transaction_type,
            quantity=tx.quantity,
            reference=tx.reference,
            notes=tx.notes,
            created_at=tx.created_at,
        )
        for tx in transactions
    ]
