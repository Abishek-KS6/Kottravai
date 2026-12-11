"""Health check endpoint for Rural Manufacturing ERP."""

from datetime import datetime, timezone

from fastapi import APIRouter

from app.core.config import settings
from app.db.session import check_database_status

router = APIRouter(tags=["Health"])


@router.get("/health", summary="Check backend and database health")
def health_check() -> dict:
    """Return service health metadata and PostgreSQL connectivity status."""
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "database": check_database_status(),
    }
