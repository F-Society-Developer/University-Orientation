"""store prediction prices in INR, keep the rate for the MGA reference

Revision ID: d4f9b2a6c7e1
Revises: c3e8a1f5d9b2
"""

from collections.abc import Sequence

from alembic import op

revision: str = "d4f9b2a6c7e1"
down_revision: str | Sequence[str] | None = "c3e8a1f5d9b2"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        "UPDATE predictions SET "
        "predicted_price = round(predicted_price / exchange_rate, 2), "
        "actual_price = round(actual_price / exchange_rate, 2)"
    )
    # MGA is only a reference: a prediction does not require a rate.
    op.alter_column("predictions", "exchange_rate", nullable=True)


def downgrade() -> None:
    # Rows saved without a rate get the INR to MGA rate of 2026-12-29.
    op.execute(
        "UPDATE predictions SET exchange_rate = 49.656716 WHERE exchange_rate IS NULL"
    )
    op.execute(
        "UPDATE predictions SET "
        "predicted_price = round(predicted_price * exchange_rate, 2), "
        "actual_price = round(actual_price * exchange_rate, 2)"
    )
    op.alter_column("predictions", "exchange_rate", nullable=False)
