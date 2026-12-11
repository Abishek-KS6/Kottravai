"""Protected Manufacturer Dashboard API routes."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import require_roles
from app.db.session import get_db
from app.models.raw_material import RawMaterial, StockTransaction
from app.models.user import User, UserRole
from app.schemas.auth import UserResponse
from app.schemas.dashboard import (
    ActivityItem,
    DashboardSummaryResponse,
    MetricSummary,
    ModuleReadiness,
)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get(
    "/summary",
    response_model=DashboardSummaryResponse,
    status_code=status.HTTP_200_OK,
    summary="Get manufacturer dashboard summary and module readiness",
)
def get_dashboard_summary(
    current_user: User = Depends(require_roles(UserRole.MANUFACTURER)),
    db: Session = Depends(get_db),
) -> DashboardSummaryResponse:
    """Return manufacturer profile, live raw material metrics, and module readiness."""
    active_materials_count = (
        db.scalar(
            select(func.count(RawMaterial.id)).where(
                RawMaterial.manufacturer_id == current_user.id,
                RawMaterial.is_active.is_(True),
            )
        )
        or 0
    )
    low_stock_count = (
        db.scalar(
            select(func.count(RawMaterial.id)).where(
                RawMaterial.manufacturer_id == current_user.id,
                RawMaterial.is_active.is_(True),
                RawMaterial.current_quantity <= RawMaterial.reorder_level,
            )
        )
        or 0
    )

    recent_txs = list(
        db.scalars(
            select(StockTransaction)
            .options(selectinload(StockTransaction.raw_material))
            .where(StockTransaction.manufacturer_id == current_user.id)
            .order_by(StockTransaction.created_at.desc(), StockTransaction.id.desc())
            .limit(5)
        ).all()
    )

    recent_activity = [
        ActivityItem(
            id=str(tx.id),
            title=(
                f"{tx.transaction_type.value}: "
                f"{tx.raw_material.material_name if tx.raw_material else 'Material'} "
                f"({tx.quantity:+} {tx.raw_material.unit if tx.raw_material else ''})"
            ).strip(),
            timestamp=tx.created_at,
            category="RAW_MATERIAL",
        )
        for tx in recent_txs
    ]

    metrics = [
        MetricSummary(
            key="total_products",
            label="Total Products",
            value=None,
            status="not_configured",
            available_in_phase="Phase 5",
            note="Finished product catalog will be added in Phase 5.",
        ),
        MetricSummary(
            key="raw_material_stock",
            label="Raw Material Stock",
            value=active_materials_count,
            status="configured",
            available_in_phase="Phase 4",
            note=f"{low_stock_count} low-stock item(s) at or below reorder level.",
        ),
        MetricSummary(
            key="active_production_orders",
            label="Active Production Orders",
            value=None,
            status="not_configured",
            available_in_phase="Phase 5",
            note="Production work orders will be added in Phase 5.",
        ),
        MetricSummary(
            key="completed_orders",
            label="Completed Orders",
            value=None,
            status="not_configured",
            available_in_phase="Phase 6",
            note="Customer order fulfillment will be added in Phase 6.",
        ),
    ]

    modules = [
        ModuleReadiness(
            key="inventory",
            name="Raw Materials & Suppliers",
            phase="Phase 4",
            configured=True,
            description="Raw materials, supplier directory, purchases, and stock audit.",
        ),
        ModuleReadiness(
            key="production",
            name="Production Management",
            phase="Phase 5",
            configured=False,
            description="Work orders, batch scheduling, and output analytics.",
        ),
        ModuleReadiness(
            key="ecommerce",
            name="E-Commerce & Orders",
            phase="Phase 6",
            configured=False,
            description="Direct storefront and buyer order fulfillment.",
        ),
        ModuleReadiness(
            key="analytics",
            name="AI/ML Intelligence",
            phase="Phase 7",
            configured=False,
            description="Demand forecasting and reorder recommendations.",
        ),
    ]

    return DashboardSummaryResponse(
        manufacturer=UserResponse.model_validate(current_user),
        metrics=metrics,
        modules=modules,
        recent_activity=recent_activity,
        generated_at=datetime.now(timezone.utc),
    )
