from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.enums import PredictionSource, PredictionStatus

CURRENCY = "INR"


class PredictionRequest(BaseModel):
    brand: str = Field(min_length=1, max_length=50)
    model: str = Field(min_length=1, max_length=50)
    year: int = Field(ge=1980, le=2100)
    km_driven: int = Field(ge=0, le=500_000)
    fuel: str
    seller_type: str
    transmission: str
    owner: str
    # Optional: the typical value of the car model is used when missing.
    mileage: float | None = Field(default=None, ge=5, le=50)
    engine: float | None = Field(default=None, ge=500, le=7000)
    max_power: float | None = Field(default=None, ge=20, le=700)
    seats: int | None = Field(default=None, ge=2, le=14)


class PredictionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())

    id: UUID
    model_version_id: UUID
    input_snapshot: dict
    predicted_price: Decimal | None
    currency: str = CURRENCY
<<<<<<< HEAD
<<<<<<< HEAD
    # Reference price in Malagasy ariary, null if no exchange rate was available.
    predicted_price_mga: Decimal | None
    exchange_rate: Decimal | None
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
    # Reference price in Malagasy ariary, null if no exchange rate was available.
    predicted_price_mga: Decimal | None
    exchange_rate: Decimal | None
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
    status: PredictionStatus
    source: PredictionSource
    latency_ms: int | None
    feedback_rating: int | None
    feedback_comment: str | None
    actual_price: Decimal | None
    created_at: datetime


class PredictionFeedbackRequest(BaseModel):
    rating: int | None = Field(default=None, ge=1, le=5)
    actual_price: Decimal | None = Field(
        default=None, gt=0, max_digits=14, decimal_places=2
    )
    comment: str | None = Field(default=None, max_length=1000)

    @model_validator(mode="after")
    def require_rating_or_price(self):
        if self.rating is None and self.actual_price is None:
            raise ValueError("Indiquez une note ou le prix réel.")
        return self
