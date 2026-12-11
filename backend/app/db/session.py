"""Database session and Supabase PostgreSQL engine management."""

from typing import Generator

from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""


def _normalize_database_url(database_url: str) -> str:
    """Ensure PostgreSQL URLs use the psycopg2 SQLAlchemy dialect."""
    if database_url.startswith("postgres://"):
        return database_url.replace("postgres://", "postgresql+psycopg2://", 1)
    if database_url.startswith("postgresql://"):
        return database_url.replace("postgresql://", "postgresql+psycopg2://", 1)
    return database_url


def _create_engine() -> Engine | None:
    """Create SQLAlchemy engine with SSL configured for Supabase PostgreSQL."""
    if not settings.DATABASE_URL:
        return None

    normalized_url = _normalize_database_url(settings.DATABASE_URL)
    connect_args: dict[str, str | int] = {}
    if normalized_url.startswith("postgresql+psycopg2://"):
        connect_args["sslmode"] = settings.DB_SSL_MODE
        connect_args["connect_timeout"] = settings.DB_CONNECT_TIMEOUT

    return create_engine(
        normalized_url,
        pool_pre_ping=True,
        connect_args=connect_args,
    )


engine = _create_engine()
SessionLocal = (
    sessionmaker(autocommit=False, autoflush=False, bind=engine)
    if engine is not None
    else None
)


def get_db() -> Generator[Session, None, None]:
    """Yield a database session for FastAPI dependency injection."""
    if SessionLocal is None:
        raise RuntimeError("Database is not configured. Set DATABASE_URL in .env.")
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _detect_provider() -> str:
    """Identify the PostgreSQL provider from DATABASE_URL without exposing secrets."""
    if "supabase.com" in settings.DATABASE_URL or "supabase.co" in settings.DATABASE_URL:
        return "supabase"
    return "postgresql"


def check_database_status() -> dict[str, str]:
    """Check Supabase PostgreSQL connectivity without raising unhandled exceptions."""
    provider = _detect_provider()
    if engine is None:
        return {
            "status": "unconfigured",
            "provider": provider,
            "ssl_mode": settings.DB_SSL_MODE,
            "detail": "DATABASE_URL is not set",
        }
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {
            "status": "connected",
            "provider": provider,
            "ssl_mode": settings.DB_SSL_MODE,
            "detail": "Supabase PostgreSQL connection healthy",
        }
    except SQLAlchemyError as exc:
        return {
            "status": "disconnected",
            "provider": provider,
            "ssl_mode": settings.DB_SSL_MODE,
            "detail": f"{exc.__class__.__name__}: database unreachable",
        }
