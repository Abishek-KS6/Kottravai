"""Pytest suite for protected Manufacturer Dashboard API."""

from typing import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import create_access_token, hash_password
from app.db.session import Base, get_db
from app.main import app
from app.models.user import User, UserRole

TEST_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine,
)


@pytest.fixture()
def db_session() -> Generator[Session, None, None]:
    """Create isolated tables per test without touching Supabase data."""
    Base.metadata.create_all(bind=test_engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the isolated test DB session."""

    def override_get_db() -> Generator[Session, None, None]:
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def _create_user_with_token(db_session: Session, role: UserRole, email: str) -> str:
    """Insert a test user with the specified role and return a signed JWT."""
    user = User(
        full_name=f"Test {role.value}",
        email=email,
        hashed_password=hash_password("TestPass123"),
        role=role,
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return create_access_token(subject=user.id, role=user.role.value)


def test_dashboard_summary_requires_authentication(client: TestClient) -> None:
    """GET /api/dashboard/summary should return 401 when unauthenticated."""
    no_auth = client.get("/api/dashboard/summary")
    assert no_auth.status_code == 401

    invalid_auth = client.get(
        "/api/dashboard/summary",
        headers={"Authorization": "Bearer invalid.token.value"},
    )
    assert invalid_auth.status_code == 401


def test_dashboard_summary_rejects_customer(
    client: TestClient,
    db_session: Session,
) -> None:
    """GET /api/dashboard/summary should return 403 for CUSTOMER users."""
    token = _create_user_with_token(db_session, UserRole.CUSTOMER, "cust@example.com")
    response = client.get(
        "/api/dashboard/summary",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 403


def test_dashboard_summary_rejects_admin(
    client: TestClient,
    db_session: Session,
) -> None:
    """GET /api/dashboard/summary should return 403 for ADMIN users."""
    token = _create_user_with_token(db_session, UserRole.ADMIN, "admin@example.com")
    response = client.get(
        "/api/dashboard/summary",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 403


def test_dashboard_summary_accepts_manufacturer(
    client: TestClient,
    db_session: Session,
) -> None:
    """GET /api/dashboard/summary should return safe profile and unconfigured metrics."""
    token = _create_user_with_token(
        db_session,
        UserRole.MANUFACTURER,
        "maker@example.com",
    )
    response = client.get(
        "/api/dashboard/summary",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    data = response.json()

    assert data["manufacturer"]["email"] == "maker@example.com"
    assert data["manufacturer"]["role"] == "MANUFACTURER"
    assert "hashed_password" not in data["manufacturer"]

    assert len(data["metrics"]) == 4
    metrics_by_key = {m["key"]: m for m in data["metrics"]}
    assert metrics_by_key["raw_material_stock"]["status"] == "configured"
    assert metrics_by_key["raw_material_stock"]["value"] == 0
    for unconfigured_key in (
        "total_products",
        "active_production_orders",
        "completed_orders",
    ):
        assert metrics_by_key[unconfigured_key]["value"] is None
        assert metrics_by_key[unconfigured_key]["status"] == "not_configured"

    assert len(data["modules"]) == 4
    modules_by_key = {m["key"]: m for m in data["modules"]}
    assert modules_by_key["inventory"]["configured"] is True
    assert data["recent_activity"] == []
