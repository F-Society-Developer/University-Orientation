"""replace orientation tables with car predictions

Revision ID: a1c5e9d40b72
Revises: e706209969b3
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "a1c5e9d40b72"
down_revision: str | Sequence[str] | None = "e706209969b3"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Destroys the orientation data.
    op.drop_table("recommendations")
    op.drop_table("student_profiles")
    op.drop_table("fields")
    op.execute("DROP TYPE recommendation_status_enum")
    op.execute("DROP TYPE recommendation_source_enum")

    op.create_table(
        "predictions",
        sa.Column("id", sa.UUID(), primary_key=True),
        sa.Column("user_id", sa.UUID(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column(
            "model_version_id",
            sa.UUID(),
            sa.ForeignKey("model_versions.id"),
            nullable=False,
        ),
        sa.Column("input_snapshot", postgresql.JSONB(), nullable=False),
        sa.Column("input_hash", sa.String(64), nullable=False),
        sa.Column("predicted_price", sa.Numeric(14, 2)),
        sa.Column(
            "status",
            sa.Enum("success", "failed", name="prediction_status_enum"),
            nullable=False,
        ),
        sa.Column(
            "source",
            sa.Enum("web", "api", "batch", name="prediction_source_enum"),
            nullable=False,
        ),
        sa.Column("latency_ms", sa.Integer()),
        sa.Column("feedback_rating", sa.SmallInteger()),
        sa.Column("feedback_comment", sa.Text()),
        sa.Column("actual_price", sa.Numeric(14, 2)),
        sa.Column("feedback_at", sa.DateTime(timezone=True)),
        sa.Column("error_message", sa.Text()),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.CheckConstraint(
            "feedback_rating IS NULL OR "
            "(feedback_rating >= 1 AND feedback_rating <= 5)",
            name="ck_predictions_feedback_rating",
        ),
    )
    op.create_index("ix_predictions_user_id", "predictions", ["user_id"])


def downgrade() -> None:
    raise NotImplementedError("The orientation data cannot be restored.")
