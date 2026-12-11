"""Pytest suite for User model, password hashing, JWT, and authentication APIs."""

from datetime import timedelta
from typing import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)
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


def test_user_model_and_roles(db_session: Session) -> None:
    """User model should persist valid roles and enforce required fields."""
    assert {r.value for r in UserRole} == {"MANUFACTURER", "CUSTOMER", "ADMIN"}

    user = User(
        full_name="Asha Artisan",
        email="asha@example.com",
        phone_number="+919876543210",
        hashed_password=hash_password("StrongPass123"),
        role=UserRole.MANUFACTURER,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    assert user.id is not None
    assert user.role == UserRole.MANUFACTURER
    assert user.is_active is True
    assert user.created_at is not None
    assert user.updated_at is not None


def test_password_hashing_and_verification() -> None:
    """Passwords should be hashed securely and verified without plain-text storage."""
    raw_password = "RuralCraft!2026"
    hashed = hash_password(raw_password)

    assert hashed != raw_password
    assert hashed.startswith("$2")
    assert verify_password(raw_password, hashed) is True
    assert verify_password("WrongPassword", hashed) is False


def test_jwt_token_creation_and_validation() -> None:
    """JWT tokens should encode user ID and role and reject invalid/expired tokens."""
    token = create_access_token(subject=42, role=UserRole.MANUFACTURER.value)
    payload = decode_access_token(token)

    assert payload["sub"] == "42"
    assert payload["role"] == "MANUFACTURER"
    assert "exp" in payload

    expired_token = create_access_token(
        subject=42,
        role=UserRole.CUSTOMER.value,
        expires_delta=timedelta(minutes=-5),
    )
    with pytest.raises(ValueError):
        decode_access_token(expired_token)

    with pytest.raises(ValueError):
        decode_access_token("not.a.valid.jwt")


def test_register_manufacturer_success(client: TestClient) -> None:
    """POST /api/auth/register should create a MANUFACTURER without returning password."""
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Ramesh Weaver",
            "email": "Ramesh@VillageCraft.in",
            "phone_number": "+919900112233",
            "password": "SecurePassword123",
            "role": "MANUFACTURER",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["full_name"] == "Ramesh Weaver"
    assert data["email"] == "ramesh@villagecraft.in"
    assert data["role"] == "MANUFACTURER"
    assert data["is_active"] is True
    assert "hashed_password" not in data
    assert "password" not in data


def test_register_customer_success(client: TestClient) -> None:
    """POST /api/auth/register should create a CUSTOMER account."""
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Meera Buyer",
            "email": "meera@example.com",
            "password": "CustomerPass123",
            "role": "CUSTOMER",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["role"] == "CUSTOMER"
    assert data["phone_number"] is None
    assert "hashed_password" not in data


def test_register_admin_rejected(client: TestClient) -> None:
    """POST /api/auth/register must reject self-registration as ADMIN."""
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Rogue Admin",
            "email": "admin@example.com",
            "password": "AdminPassword123",
            "role": "ADMIN",
        },
    )
    assert response.status_code == 422


def test_register_duplicate_email_rejected(client: TestClient) -> None:
    """POST /api/auth/register should reject duplicate email addresses."""
    payload = {
        "full_name": "Kiran Potter",
        "email": "kiran@example.com",
        "password": "PotteryPass123",
        "role": "MANUFACTURER",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    duplicate = client.post("/api/auth/register", json=payload)
    assert duplicate.status_code == 409


def test_login_success_and_me_endpoint(client: TestClient) -> None:
    """POST /api/auth/login should issue a JWT accepted by GET /api/auth/me."""
    client.post(
        "/api/auth/register",
        json={
            "full_name": "Sita Looms",
            "email": "sita@example.com",
            "password": "WeavingPass123",
            "role": "MANUFACTURER",
        },
    )

    login_response = client.post(
        "/api/auth/login",
        json={"email": "sita@example.com", "password": "WeavingPass123"},
    )
    assert login_response.status_code == 200
    login_data = login_response.json()
    assert login_data["token_type"] == "bearer"
    assert login_data["user"]["email"] == "sita@example.com"
    assert "hashed_password" not in login_data["user"]

    token = login_data["access_token"]
    me_response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_response.status_code == 200
    me_data = me_response.json()
    assert me_data["email"] == "sita@example.com"
    assert me_data["role"] == "MANUFACTURER"


def test_login_invalid_credentials_rejected(client: TestClient) -> None:
    """POST /api/auth/login should reject wrong password or unknown email."""
    client.post(
        "/api/auth/register",
        json={
            "full_name": "Devendra Bamboo",
            "email": "devendra@example.com",
            "password": "CorrectPassword123",
            "role": "CUSTOMER",
        },
    )

    wrong_pw = client.post(
        "/api/auth/login",
        json={"email": "devendra@example.com", "password": "WrongPassword"},
    )
    assert wrong_pw.status_code == 401

    unknown_user = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "CorrectPassword123"},
    )
    assert unknown_user.status_code == 401


def test_me_without_token_rejected(client: TestClient) -> None:
    """GET /api/auth/me must reject requests without a valid Bearer token."""
    no_token = client.get("/api/auth/me")
    assert no_token.status_code == 401

    bad_token = client.get(
        "/api/auth/me",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert bad_token.status_code == 401
