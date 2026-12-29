from uuid import UUID

from sqlalchemy import delete, or_, select, update
from sqlalchemy.orm import Session

from app.models.audit_event import AuditEvent
from app.models.prediction import Prediction
from app.models.user import User


def normalize_email(email: str) -> str:
    return email.strip().lower()


def get_user_by_email(
    db: Session,
    email: str,
    *,
    for_update: bool = False,
) -> User | None:

    statement = select(User).where(User.email == normalize_email(email))

    if for_update:
        statement = statement.with_for_update()

    return db.scalar(statement)


def get_user_by_id(
    db: Session,
    user_id: UUID,
) -> User | None:

    return db.get(User, user_id)


def count_users(db: Session) -> int:
    from sqlalchemy import func

    return db.scalar(select(func.count(User.id))) or 0


def list_users(
    db: Session,
    limit: int,
    offset: int,
    search: str | None = None,
) -> list[User]:
    statement = select(User)
    if search:
        statement = statement.where(
            or_(
                *(
                    column.icontains(search, autoescape=True)
                    for column in (User.email, User.first_name, User.last_name)
                )
            )
        )
    statement = statement.order_by(User.created_at.desc(), User.id)
    return list(db.scalars(statement.limit(limit).offset(offset)).all())


def delete_user_and_references(db: Session, user: User) -> None:
    """Delete the user's predictions; audit events are kept without the actor."""
    db.execute(delete(Prediction).where(Prediction.user_id == user.id))
    db.execute(
        update(AuditEvent)
        .where(AuditEvent.actor_user_id == user.id)
        .values(actor_user_id=None)
    )
    db.delete(user)
