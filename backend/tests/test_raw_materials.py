"""Pytest suite for Phase 4 Raw Materials, Suppliers, Purchases, and Stock Transactions."""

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


def _create_user_token(db_session: Session, role: UserRole, email: str) -> str:
    """Create a user and return a Bearer token."""
    user = User(
        full_name=f"User {email}",
        email=email,
        hashed_password=hash_password("TestPass123"),
        role=role,
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return create_access_token(subject=user.id, role=user.role.value)


def test_raw_materials_require_manufacturer_role(
    client: TestClient,
    db_session: Session,
) -> None:
    """Raw material endpoints should reject unauthenticated and CUSTOMER users."""
    assert client.get("/api/raw-materials").status_code == 401

    cust_token = _create_user_token(db_session, UserRole.CUSTOMER, "cust@example.com")
    resp = client.get(
        "/api/raw-materials",
        headers={"Authorization": f"Bearer {cust_token}"},
    )
    assert resp.status_code == 403


def test_raw_material_crud_and_duplicate_code_rejection(
    client: TestClient,
    db_session: Session,
) -> None:
    """Manufacturers can create, update, list, and deactivate raw materials."""
    token = _create_user_token(db_session, UserRole.MANUFACTURER, "maker1@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/raw-materials",
        headers=headers,
        json={
            "material_name": "Organic Cotton Yarn",
            "material_code": "cotton-01",
            "category": "Fiber",
            "unit": "kg",
            "current_quantity": 5,
            "reorder_level": 10,
            "unit_cost": 250,
        },
    )
    assert created.status_code == 201
    mat = created.json()
    assert mat["material_code"] == "COTTON-01"
    assert mat["is_low_stock"] is True

    duplicate = client.post(
        "/api/raw-materials",
        headers=headers,
        json={
            "material_name": "Duplicate Cotton",
            "material_code": "COTTON-01",
            "category": "Fiber",
            "unit": "kg",
        },
    )
    assert duplicate.status_code == 409

    updated = client.patch(
        f"/api/raw-materials/{mat['id']}",
        headers=headers,
        json={"reorder_level": 2},
    )
    assert updated.status_code == 200
    assert updated.json()["is_low_stock"] is False

    deactivated = client.delete(
        f"/api/raw-materials/{mat['id']}",
        headers=headers,
    )
    assert deactivated.status_code == 200
    assert deactivated.json()["is_active"] is False
    assert client.get("/api/raw-materials", headers=headers).json() == []


def test_multi_item_purchase_increases_stock_and_logs_transactions(
    client: TestClient,
    db_session: Session,
) -> None:
    """Recording a purchase should calculate totals, increase stock, and log transactions."""
    token = _create_user_token(db_session, UserRole.MANUFACTURER, "maker2@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    mat1 = client.post(
        "/api/raw-materials",
        headers=headers,
        json={
            "material_name": "Bamboo Strips",
            "material_code": "BAM-01",
            "category": "Wood",
            "unit": "kg",
            "current_quantity": 10,
            "reorder_level": 5,
            "unit_cost": 100,
        },
    ).json()

    mat2 = client.post(
        "/api/raw-materials",
        headers=headers,
        json={
            "material_name": "Natural Indigo Dye",
            "material_code": "DYE-01",
            "category": "Dye",
            "unit": "litre",
            "current_quantity": 2,
            "reorder_level": 5,
            "unit_cost": 400,
        },
    ).json()

    supplier = client.post(
        "/api/suppliers",
        headers=headers,
        json={
            "supplier_name": "Green Valley Agro Co-op",
            "contact_person": "Hari",
            "email": "hari@greenvalley.in",
        },
    ).json()

    purchase_resp = client.post(
        "/api/purchases",
        headers=headers,
        json={
            "supplier_id": supplier["id"],
            "purchase_reference": "PO-2026-001",
            "purchase_date": "2026-12-11",
            "notes": "Monthly restock",
            "items": [
                {"raw_material_id": mat1["id"], "quantity": 15, "unit_cost": 110},
                {"raw_material_id": mat2["id"], "quantity": 5, "unit_cost": 420},
            ],
        },
    )
    assert purchase_resp.status_code == 201
    purchase = purchase_resp.json()
    assert float(purchase["total_amount"]) == 15 * 110 + 5 * 420
    assert len(purchase["items"]) == 2

    materials = {
        m["id"]: m for m in client.get("/api/raw-materials", headers=headers).json()
    }
    assert float(materials[mat1["id"]]["current_quantity"]) == 25.0
    assert float(materials[mat2["id"]]["current_quantity"]) == 7.0

    txs = client.get("/api/raw-materials/transactions", headers=headers).json()
    purchase_txs = [t for t in txs if t["transaction_type"] == "PURCHASE"]
    assert len(purchase_txs) == 2


def test_negative_quantities_and_invalid_adjustments_rejected(
    client: TestClient,
    db_session: Session,
) -> None:
    """Negative creation quantities and stock adjustments below zero must be rejected."""
    token = _create_user_token(db_session, UserRole.MANUFACTURER, "maker3@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    bad_mat = client.post(
        "/api/raw-materials",
        headers=headers,
        json={
            "material_name": "Clay",
            "material_code": "CLAY-01",
            "category": "Mineral",
            "unit": "kg",
            "current_quantity": -5,
        },
    )
    assert bad_mat.status_code == 422

    mat = client.post(
        "/api/raw-materials",
        headers=headers,
        json={
            "material_name": "Clay",
            "material_code": "CLAY-01",
            "category": "Mineral",
            "unit": "kg",
            "current_quantity": 5,
        },
    ).json()

    over_deduct = client.post(
        f"/api/raw-materials/{mat['id']}/adjust-stock",
        headers=headers,
        json={"quantity": -10, "notes": "Invalid deduction"},
    )
    assert over_deduct.status_code == 400
