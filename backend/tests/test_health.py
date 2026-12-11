"""Tests for root, health check, and CORS configuration."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_read_root() -> None:
    """GET / should return API welcome metadata."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "Rural Manufacturing ERP" in data["message"]
    assert data["health"] == "/api/health"
    assert data["docs"] == "/docs"


def test_health_check() -> None:
    """GET /api/health should return service and database status."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "Rural Manufacturing ERP"
    assert "version" in data
    assert "environment" in data
    assert "timestamp" in data
    assert "database" in data
    assert data["database"]["status"] in {"connected", "disconnected", "unconfigured"}


def test_cors_allows_frontend_origin() -> None:
    """CORS headers should allow configured Vite frontend origin."""
    response = client.get(
        "/api/health",
        headers={"Origin": "http://localhost:5173"},
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
