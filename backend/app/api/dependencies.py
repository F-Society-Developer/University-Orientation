from collections.abc import Generator

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core import config
from app.db.session import SessionLocal
from app.models.enums import UserRole
from app.models.user import User
from app.repositories.user_repository import get_user_by_id
from app.services.auth_service import get_auth_disabled_user
from app.services.token_service import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/token", auto_error=False)


def get_db() -> Generator[Session]:
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


def get_current_user(
    token: str | None = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:

<<<<<<< HEAD
<<<<<<< HEAD
    if config.AUTH_DISABLED:
        return get_auth_disabled_user(db)

=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
    if config.AUTH_DISABLED:
        return get_auth_disabled_user(db)

>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
    if token is None:
        raise HTTPException(
            status_code=401,
            detail="Authentification requise.",
        )

    try:
        user_id = decode_access_token(token)

    except (
        jwt.InvalidTokenError,
        ValueError,
    ):
        raise HTTPException(
            status_code=401,
            detail="Token invalide.",
        )

    user = get_user_by_id(
        db,
        user_id,
    )

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Utilisateur introuvable.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Compte désactivé.",
        )

    return user


def require_admin(
    current_user: User = Depends(get_current_user),
) -> User:

    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=403,
            detail="Accès administrateur requis.",
        )

    return current_user
