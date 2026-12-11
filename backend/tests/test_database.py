"""Tests for Supabase PostgreSQL database configuration and connectivity."""

from unittest.mock import MagicMock, patch

from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import (
    _normalize_database_url,
    check_database_status,
    engine,
    get_db,
)


def test_normalize_database_url_uses_psycopg2() -> None:
    """PostgreSQL URLs should normalize to the psycopg2 SQLAlchemy dialect."""
    assert _normalize_database_url("postgres://user:pass@host:5432/db").startswith(
        "postgresql+psycopg2://"
    )
    assert _normalize_database_url("postgresql://user:pass@host:5432/db").startswith(
        "postgresql+psycopg2://"
    )


def test_supabase_engine_ssl_configuration() -> None:
    """SQLAlchemy engine should be configured for PostgreSQL with SSL enabled."""
    assert engine is not None
    assert engine.dialect.name == "postgresql"
    assert engine.dialect.driver == "psycopg2"
    assert settings.DB_SSL_MODE == "require"


def test_get_db_yields_and_closes_session() -> None:
    """get_db dependency should yield a SQLAlchemy Session and close it cleanly."""
    generator = get_db()
    session = next(generator)
    assert isinstance(session, Session)
    generator.close()


def test_check_database_status_connected() -> None:
    """check_database_status should report connected when SELECT 1 succeeds."""
    mock_conn = MagicMock()
    mock_ctx = MagicMock()
    mock_ctx.__enter__.return_value = mock_conn
    mock_ctx.__exit__.return_value = False

    with patch.object(engine, "connect", return_value=mock_ctx):
        result = check_database_status()

    assert result["status"] == "connected"
    assert result["ssl_mode"] == "require"
    mock_conn.execute.assert_called_once()


def test_check_database_status_disconnected_hides_secrets() -> None:
    """check_database_status should report disconnected without leaking secrets."""
    with patch.object(
        engine,
        "connect",
        side_effect=OperationalError("SELECT 1", {}, Exception("timeout")),
    ):
        result = check_database_status()

    assert result["status"] == "disconnected"
    assert "OperationalError" in result["detail"]
    assert "@" not in result["detail"]
    assert "postgres." not in result["detail"]
