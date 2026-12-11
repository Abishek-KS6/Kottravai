"""Pydantic request and response schemas for authentication."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models.user import UserRole


class RegisterRequest(BaseModel):
    """Request payload for user registration."""

    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone_number: str | None = Field(default=None, max_length=30)
    password: str = Field(..., min_length=8, max_length=72)
    role: UserRole

    @field_validator("full_name")
    @classmethod
    def strip_full_name(cls, value: str) -> str:
        """Trim surrounding whitespace and reject blank names."""
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return cleaned

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        """Normalize email address to lowercase."""
        return str(value).strip().lower()

    @field_validator("role")
    @classmethod
    def disallow_admin_self_registration(cls, value: UserRole) -> UserRole:
        """Prevent self-registration with the ADMIN role."""
        if value == UserRole.ADMIN:
            raise ValueError(
                "Self-registration as ADMIN is not permitted. "
                "Choose MANUFACTURER or CUSTOMER."
            )
        return value


class LoginRequest(BaseModel):
    """Request payload for user login."""

    email: EmailStr
    password: str = Field(..., min_length=1, max_length=72)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        """Normalize email address to lowercase."""
        return str(value).strip().lower()


class UserResponse(BaseModel):
    """Safe user profile response without sensitive credentials."""

    id: int
    full_name: str
    email: EmailStr
    phone_number: str | None = None
    role: UserRole
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    """JWT authentication token response."""

    access_token: str
    token_type: str = "bearer"
    user: UserResponse
