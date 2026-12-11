"""Alembic migration environment configured for Rural Manufacturing ERP."""

from logging.config import fileConfig

from alembic import context
from sqlalchemy import create_engine, pool

from app import models  # noqa: F401 - ensures models are registered on Base.metadata
from app.core.config import settings
from app.db.session import Base, _normalize_database_url

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def _get_database_url() -> str:
    """Return normalized SQLAlchemy database URL from application settings."""
    if not settings.DATABASE_URL:
        raise RuntimeError("DATABASE_URL must be configured to run Alembic migrations.")
    return _normalize_database_url(settings.DATABASE_URL)


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode."""
    url = _get_database_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode with SSL configured for Supabase."""
    url = _get_database_url()
    connect_args: dict[str, str | int] = {}
    if url.startswith("postgresql+psycopg2://"):
        connect_args["sslmode"] = settings.DB_SSL_MODE
        connect_args["connect_timeout"] = settings.DB_CONNECT_TIMEOUT

    connectable = create_engine(
        url,
        poolclass=pool.NullPool,
        connect_args=connect_args,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
