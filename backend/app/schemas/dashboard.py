"""Pydantic response schemas for the Manufacturer Dashboard."""

from datetime import datetime

from pydantic import BaseModel

from app.schemas.auth import UserResponse


class MetricSummary(BaseModel):
    """Status-aware placeholder for a dashboard KPI metric."""

    key: str
    label: str
    value: int | float | None = None
    status: str
    available_in_phase: str
    note: str


class ModuleReadiness(BaseModel):
    """Readiness status of an ERP module."""

    key: str
    name: str
    phase: str
    configured: bool
    description: str


class ActivityItem(BaseModel):
    """Structured activity entry when operational logs are available."""

    id: str
    title: str
    timestamp: datetime
    category: str


class DashboardSummaryResponse(BaseModel):
    """Manufacturer dashboard summary payload."""

    manufacturer: UserResponse
    metrics: list[MetricSummary]
    modules: list[ModuleReadiness]
    recent_activity: list[ActivityItem]
    generated_at: datetime
