from datetime import datetime
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base
from app.models.enums import (
    Environment,
    environment_enum,
)


class MonitoringRun(Base):
    __tablename__ = "monitoring_runs"

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )

    model_version_id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("model_versions.id"),
        nullable=False,
    )

    environment: Mapped[Environment] = mapped_column(
        environment_enum,
        nullable=False,
    )

    reference_dvc_revision: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    period_start: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    period_end: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    sample_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    data_drift_detected: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
    )

    prediction_drift_detected: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
    )

    data_drift_score: Mapped[Decimal | None] = mapped_column(
        Numeric,
        nullable=True,
    )

    prediction_drift_score: Mapped[Decimal | None] = mapped_column(
        Numeric,
        nullable=True,
    )

    feature_drift: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
    )

    data_quality: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
    )

    prediction_distribution: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
    )

    performance_metrics: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
    )

    report_uri: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )