from datetime import datetime
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base
from app.models.enums import (
    PredictionSource,
    PredictionStatus,
    prediction_source_enum,
    prediction_status_enum,
)


class Prediction(Base):
    __tablename__ = "predictions"

    __table_args__ = (
        CheckConstraint(
            "feedback_rating IS NULL OR "
            "(feedback_rating >= 1 AND feedback_rating <= 5)",
            name="ck_predictions_feedback_rating",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), primary_key=True, default=uuid4
    )
    user_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True
    )
    model_version_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("model_versions.id"), nullable=False
    )
    input_snapshot: Mapped[dict] = mapped_column(JSONB, nullable=False)
    input_hash: Mapped[str] = mapped_column(String(64), nullable=False)
<<<<<<< HEAD
<<<<<<< HEAD
    # Prices are in INR; exchange_rate (INR to MGA) gives the MGA reference.
    predicted_price: Mapped[Decimal | None] = mapped_column(Numeric(14, 2))
    exchange_rate: Mapped[Decimal | None] = mapped_column(Numeric(14, 6))
=======
    predicted_price: Mapped[Decimal | None] = mapped_column(Numeric(14, 2))
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
    # Prices are in INR; exchange_rate (INR to MGA) gives the MGA reference.
    predicted_price: Mapped[Decimal | None] = mapped_column(Numeric(14, 2))
    exchange_rate: Mapped[Decimal | None] = mapped_column(Numeric(14, 6))
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
    status: Mapped[PredictionStatus] = mapped_column(
        prediction_status_enum, nullable=False
    )
    source: Mapped[PredictionSource] = mapped_column(
        prediction_source_enum, nullable=False
    )
    latency_ms: Mapped[int | None] = mapped_column(Integer)
    feedback_rating: Mapped[int | None] = mapped_column(SmallInteger)
    feedback_comment: Mapped[str | None] = mapped_column(Text)
    actual_price: Mapped[Decimal | None] = mapped_column(Numeric(14, 2))
    feedback_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    error_message: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13

    @property
    def predicted_price_mga(self) -> Decimal | None:
        if self.predicted_price is None or self.exchange_rate is None:
            return None
        return (self.predicted_price * self.exchange_rate).quantize(Decimal("0.01"))
<<<<<<< HEAD
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
