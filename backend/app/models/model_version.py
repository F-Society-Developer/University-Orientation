from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base
from app.models.enums import (
    Environment,
    ModelStatus,
    TrainingType,
    environment_enum,
    model_status_enum,
    training_type_enum,
)


class ModelVersion(Base):
    __tablename__ = "model_versions"

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    version: Mapped[str] = mapped_column(
        String(30),
        unique=True,
        nullable=False,
    )

    algorithm: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    status: Mapped[ModelStatus] = mapped_column(
        model_status_enum,
        nullable=False,
    )

    training_type: Mapped[TrainingType] = mapped_column(
        training_type_enum,
        nullable=False,
    )

    parent_model_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("model_versions.id"),
        nullable=True,
    )

    mlflow_run_id: Mapped[str | None] = mapped_column(
        String(255),
        unique=True,
        nullable=True,
    )

    mlflow_model_uri: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    dvc_revision: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    dataset_path: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    git_commit_sha: Mapped[str | None] = mapped_column(
        String(40),
        nullable=True,
    )

    feature_schema_version: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True,
    )

    metrics: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
    )

    model_signature: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
    )

    docker_image: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    docker_tag: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    docker_digest: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    environment: Mapped[Environment] = mapped_column(
        environment_enum,
        nullable=False,
    )

    retraining_reason: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    validated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    deployed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    archived_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )