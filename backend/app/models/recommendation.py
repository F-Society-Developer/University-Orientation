from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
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
    RecommendationSource,
    RecommendationStatus,
    recommendation_source_enum,
    recommendation_status_enum,
)


class Recommendation(Base):
    __tablename__ = "recommendations"

    __table_args__ = (
        CheckConstraint(
            "feedback_rating IS NULL OR "
            "(feedback_rating >= 1 AND feedback_rating <= 5)",
            name="ck_recommendations_feedback_rating",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )

    request_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        unique=True,
        nullable=False,
        default=uuid4,
    )

    student_profile_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("student_profiles.id"),
        nullable=False,
    )

    model_version_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("model_versions.id"),
        nullable=False,
    )

    input_snapshot: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False,
    )

    input_hash: Mapped[str | None] = mapped_column(
        String(128),
        nullable=True,
    )

    results: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
    )

    top_field_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("fields.id"),
        nullable=True,
    )

    status: Mapped[RecommendationStatus] = mapped_column(
        recommendation_status_enum,
        nullable=False,
    )

    latency_ms: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    source: Mapped[RecommendationSource] = mapped_column(
        recommendation_source_enum,
        nullable=False,
    )

    feedback_rating: Mapped[int | None] = mapped_column(
        SmallInteger,
        nullable=True,
    )

    feedback_comment: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    error_code: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    error_message: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )