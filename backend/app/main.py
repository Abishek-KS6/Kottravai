"""FastAPI application entry point for Rural Manufacturing ERP."""

import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes.auth import router as auth_router
from app.api.routes.dashboard import router as dashboard_router
from app.api.routes.health import router as health_router
from app.api.routes.raw_materials import (
    purchases_router,
    raw_materials_router,
    suppliers_router,
)
from app.core.config import settings

logger = logging.getLogger(__name__)


def create_application() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    application = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="AI-Powered Rural Manufacturing ERP and E-Commerce Platform",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.include_router(health_router, prefix="/api")
    application.include_router(auth_router, prefix="/api")
    application.include_router(dashboard_router, prefix="/api")
    application.include_router(raw_materials_router, prefix="/api")
    application.include_router(suppliers_router, prefix="/api")
    application.include_router(purchases_router, prefix="/api")

    @application.get("/", tags=["Root"], summary="API Root")
    def read_root() -> dict[str, str]:
        """Return API welcome metadata and useful endpoint paths."""
        return {
            "message": f"Welcome to {settings.APP_NAME} API",
            "version": settings.APP_VERSION,
            "health": "/api/health",
            "docs": "/docs",
        }

    @application.exception_handler(Exception)
    async def unhandled_exception_handler(
        request: Request, exc: Exception
    ) -> JSONResponse:
        """Handle unexpected server errors without leaking internal details."""
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error"},
        )

    return application


app = create_application()
