from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models.enums import UserRole


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
    first_name: str | None
    last_name: str | None
    role: UserRole
    is_active: bool
    email_verified_at: datetime | None
    created_at: datetime


class UserUpdate(BaseModel):
    first_name: str | None = Field(default=None, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    role: UserRole | None = None
    is_active: bool | None = None

    @field_validator("role", "is_active")
    @classmethod
    def not_null(cls, value):
        # Omit the field to keep it; an explicit null is an error.
        if value is None:
            raise ValueError("Valeur obligatoire.")
        return value


class PasswordReset(BaseModel):
    password: str = Field(min_length=8, max_length=128)
