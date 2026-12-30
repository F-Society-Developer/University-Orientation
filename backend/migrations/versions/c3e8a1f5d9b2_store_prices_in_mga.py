"""store prediction prices in MGA

Revision ID: c3e8a1f5d9b2
Revises: b7d2f4a9c1e3
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "c3e8a1f5d9b2"
down_revision: str | Sequence[str] | None = "b7d2f4a9c1e3"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

# INR to MGA on 2026-12-29 (exchangerate-api.com), for rows saved in INR.
BACKFILL_RATE = "49.656716"


def upgrade() -> None:
    op.add_column("predictions", sa.Column("exchange_rate", sa.Numeric(14, 6)))
    op.execute(
        f"UPDATE predictions SET exchange_rate = {BACKFILL_RATE}, "
        f"predicted_price = round(predicted_price * {BACKFILL_RATE}, 2), "
        f"actual_price = round(actual_price * {BACKFILL_RATE}, 2)"
    )
    op.alter_column("predictions", "exchange_rate", nullable=False)


def downgrade() -> None:
    op.execute(
        "UPDATE predictions SET "
        "predicted_price = round(predicted_price / exchange_rate, 2), "
        "actual_price = round(actual_price / exchange_rate, 2)"
    )
    op.drop_column("predictions", "exchange_rate")
