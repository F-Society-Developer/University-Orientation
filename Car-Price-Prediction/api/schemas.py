"""Request and response schemas for the real car price model."""
from pydantic import BaseModel, ConfigDict, Field


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    year: int = Field(ge=1900, le=2100)
    km_driven: float = Field(ge=0)
    mileage: float | None = Field(default=None, gt=0)
    engine: float | None = Field(default=None, gt=0)
    max_power: float | None = Field(default=None, gt=0)
    seats: float | None = Field(default=None, gt=0)
    brand: str = Field(min_length=1, max_length=100)
    model: str = Field(min_length=1, max_length=100)
    fuel: str = Field(min_length=1, max_length=100)
    seller_type: str = Field(min_length=1, max_length=100)
    transmission: str = Field(min_length=1, max_length=100)
    owner: str = Field(min_length=1, max_length=100)


class PredictionResponse(BaseModel):
    estimated_price_inr: float = Field(gt=0)
    currency: str = "INR"
    model_repository: str
    model_revision: str


class ModelInfoResponse(BaseModel):
    repository: str
    revision: str
    framework: str
    model_type: str


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
