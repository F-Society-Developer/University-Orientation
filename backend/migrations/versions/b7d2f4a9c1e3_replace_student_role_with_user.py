"""replace student and Master roles with user

Revision ID: b7d2f4a9c1e3
Revises: a1c5e9d40b72
"""

from collections.abc import Sequence

from alembic import op

revision: str = "b7d2f4a9c1e3"
down_revision: str | Sequence[str] | None = "a1c5e9d40b72"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _replace_roles(values: str, mapping: str) -> None:
    # PostgreSQL cannot drop enum values: build a new type and convert the column.
    op.execute("ALTER TYPE user_role_enum RENAME TO user_role_enum_old")
    op.execute(f"CREATE TYPE user_role_enum AS ENUM ({values})")
    op.execute(
        "ALTER TABLE users ALTER COLUMN role TYPE user_role_enum "
        f"USING (CASE {mapping} ELSE role::text END)::user_role_enum"
    )
    op.execute("DROP TYPE user_role_enum_old")


def upgrade() -> None:
    _replace_roles(
        "'user', 'admin'",
        "WHEN role::text IN ('student', 'Master') THEN 'user'",
    )


def downgrade() -> None:
    _replace_roles("'student', 'admin'", "WHEN role::text = 'user' THEN 'student'")
