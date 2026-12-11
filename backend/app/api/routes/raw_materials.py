"""FastAPI routes for Raw Materials, Suppliers, Purchases, and Stock Transactions."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.db.session import get_db
from app.models.user import User, UserRole
from app.schemas.raw_material import (
    MaterialPurchaseCreate,
    MaterialPurchaseResponse,
    RawMaterialCreate,
    RawMaterialResponse,
    RawMaterialUpdate,
    StockAdjustmentCreate,
    StockTransactionResponse,
    SupplierCreate,
    SupplierResponse,
    SupplierUpdate,
)
from app.services import raw_material_service

raw_materials_router = APIRouter(prefix="/raw-materials", tags=["Raw Materials"])
suppliers_router = APIRouter(prefix="/suppliers", tags=["Suppliers"])
purchases_router = APIRouter(prefix="/purchases", tags=["Material Purchases"])


@raw_materials_router.get(
    "",
    response_model=list[RawMaterialResponse],
    summary="List raw materials for the authenticated manufacturer",
)
def get_raw_materials(
    include_inactive: bool = Query(default=False),
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
) -> list[RawMaterialResponse]:
    """Return raw materials owned by the manufacturer."""
    return raw_material_service.list_raw_materials(
        db=db,
        manufacturer_id=current_user.id,
        include_inactive=include_inactive,
    )


@raw_materials_router.post(
    "",
    response_model=RawMaterialResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a new raw material",
)
def create_raw_material(
    payload: RawMaterialCreate,
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
) -> RawMaterialResponse:
    """Create a new raw material for the authenticated manufacturer."""
    return raw_material_service.create_raw_material(
        db=db,
        manufacturer_id=current_user.id,
        payload=payload,
    )


@raw_materials_router.get(
    "/transactions",
    response_model=list[StockTransactionResponse],
    summary="List raw material stock transactions",
)
def get_stock_transactions(
    limit: int = Query(default=50, ge=1, le=200),
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
) -> list[StockTransactionResponse]:
    """Return recent stock movement audit records."""
    return raw_material_service.list_stock_transactions(
        db=db,
        manufacturer_id=current_user.id,
        limit=limit,
    )


@raw_materials_router.patch(
    "/{material_id}",
    response_model=RawMaterialResponse,
    summary="Update a raw material",
)
def update_raw_material(
    material_id: int,
    payload: RawMaterialUpdate,
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
) -> RawMaterialResponse:
    """Update raw material attributes or thresholds."""
    return raw_material_service.update_raw_material(
        db=db,
        manufacturer_id=current_user.id,
        material_id=material_id,
        payload=payload,
    )


@raw_materials_router.delete(
    "/{material_id}",
    response_model=RawMaterialResponse,
    summary="Deactivate a raw material",
)
def deactivate_raw_material(
    material_id: int,
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
) -> RawMaterialResponse:
    """Soft-deactivate a raw material."""
    return raw_material_service.deactivate_raw_material(
        db=db,
        manufacturer_id=current_user.id,
        material_id=material_id,
    )


@raw_materials_router.post(
    "/{material_id}/adjust-stock",
    response_model=RawMaterialResponse,
    summary="Adjust raw material stock quantity",
)
def adjust_stock(
    material_id: int,
    payload: StockAdjustmentCreate,
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
) -> RawMaterialResponse:
    """Record a manual stock adjustment while preventing negative stock."""
    return raw_material_service.adjust_raw_material_stock(
        db=db,
        manufacturer_id=current_user.id,
        material_id=material_id,
        payload=payload,
    )


@suppliers_router.get(
    "",
    response_model=list[SupplierResponse],
    summary="List suppliers for the authenticated manufacturer",
)
def get_suppliers(
    include_inactive: bool = Query(default=False),
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
):
    """Return suppliers owned by the manufacturer."""
    return raw_material_service.list_suppliers(
        db=db,
        manufacturer_id=current_user.id,
        include_inactive=include_inactive,
    )


@suppliers_router.post(
    "",
    response_model=SupplierResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Add a new supplier",
)
def create_supplier(
    payload: SupplierCreate,
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
):
    """Create a new supplier."""
    return raw_material_service.create_supplier(
        db=db,
        manufacturer_id=current_user.id,
        payload=payload,
    )


@suppliers_router.patch(
    "/{supplier_id}",
    response_model=SupplierResponse,
    summary="Update a supplier",
)
def update_supplier(
    supplier_id: int,
    payload: SupplierUpdate,
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
):
    """Update supplier details."""
    return raw_material_service.update_supplier(
        db=db,
        manufacturer_id=current_user.id,
        supplier_id=supplier_id,
        payload=payload,
    )


@suppliers_router.delete(
    "/{supplier_id}",
    response_model=SupplierResponse,
    summary="Deactivate a supplier",
)
def deactivate_supplier(
    supplier_id: int,
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
):
    """Soft-deactivate a supplier."""
    return raw_material_service.deactivate_supplier(
        db=db,
        manufacturer_id=current_user.id,
        supplier_id=supplier_id,
    )


@purchases_router.get(
    "",
    response_model=list[MaterialPurchaseResponse],
    summary="List raw material purchases",
)
def get_purchases(
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
) -> list[MaterialPurchaseResponse]:
    """Return purchase orders recorded by the manufacturer."""
    return raw_material_service.list_purchases(
        db=db,
        manufacturer_id=current_user.id,
    )


@purchases_router.post(
    "",
    response_model=MaterialPurchaseResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Record a multi-item raw material purchase",
)
def create_purchase(
    payload: MaterialPurchaseCreate,
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
) -> MaterialPurchaseResponse:
    """Record a supplier purchase, increase stock, and create transactions."""
    return raw_material_service.record_purchase(
        db=db,
        manufacturer_id=current_user.id,
        payload=payload,
    )
