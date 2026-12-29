from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.audit_events import AuditEventType
from app.models.user import User
from app.repositories.user_repository import delete_user_and_references, get_user_by_id
from app.schemas.user import UserUpdate
from app.services.audit_event_service import record_audit_event
from app.services.password_service import hash_password


class UserNotFoundError(Exception):
    pass


class SelfModificationError(Exception):
    """An admin may not lock themselves out."""


def get_user(db: Session, user_id: UUID) -> User:
    user = get_user_by_id(db, user_id)
    if user is None:
        raise UserNotFoundError()
    return user


def _audit(db, event_type, actor, user, action, old=None, new=None):
    record_audit_event(
        db,
        event_type=event_type,
        actor_user_id=actor.id,
        entity_type="user",
        entity_id=user.id,
        action=action,
        old_values=old,
        new_values=new,
    )


def update_user(db: Session, actor: User, user_id: UUID, data: UserUpdate) -> User:
    user = get_user(db, user_id)
    changes = {
        key: value
        for key, value in data.model_dump(exclude_unset=True).items()
        if getattr(user, key) != value
    }
    if user.id == actor.id and {"role", "is_active"} & changes.keys():
        raise SelfModificationError()
    if not changes:
        return user

    old = {key: getattr(user, key) for key in changes}
    for key, value in changes.items():
        setattr(user, key, value)
    _audit(db, AuditEventType.USER_UPDATED, actor, user, "admin_update", old, changes)
    db.commit()
    db.refresh(user)
    return user


def reset_password(db: Session, actor: User, user_id: UUID, password: str) -> None:
    user = get_user(db, user_id)
    user.password_hash = hash_password(password)
    _audit(db, AuditEventType.USER_PASSWORD_RESET, actor, user, "admin_reset")
    db.commit()


def mark_email_verified(db: Session, actor: User, user_id: UUID) -> User:
    user = get_user(db, user_id)
    if user.email_verified_at is None:
        user.email_verified_at = datetime.now(UTC)
        user.otp_hash = None
        user.otp_expires_at = None
        user.otp_attempts = 0
        _audit(db, AuditEventType.EMAIL_VERIFIED, actor, user, "admin_verify")
        db.commit()
        db.refresh(user)
    return user


def delete_user(db: Session, actor: User, user_id: UUID) -> None:
    user = get_user(db, user_id)
    if user.id == actor.id:
        raise SelfModificationError()
    _audit(db, AuditEventType.USER_DELETED, actor, user, "admin_delete")
    delete_user_and_references(db, user)
    db.commit()
