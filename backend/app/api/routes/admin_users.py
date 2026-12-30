from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)
from sqlalchemy.orm import Session

from app.api.dependencies import (
    get_db,
    require_admin,
)
from app.models.user import User
from app.repositories.user_repository import list_users
from app.schemas.auth import (
    AdminCreateUserRequest,
)
from app.schemas.user import PasswordReset, UserResponse, UserUpdate
from app.services.auth_service import (
    EmailAlreadyExistsError,
    EmailSendError,
    create_user_by_admin,
)
from app.services.user_admin_service import (
    SelfModificationError,
    UserNotFoundError,
    delete_user,
    get_user,
    mark_email_verified,
    reset_password,
    update_user,
)

router = APIRouter(
    prefix="/admin/users",
    tags=["Admin Users"],
)


@router.post(
    "",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_user(
    data: AdminCreateUserRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    try:
        return create_user_by_admin(
            db,
            data,
        )

    except EmailAlreadyExistsError:
        raise HTTPException(
            status_code=409,
            detail="Un compte existe déjà avec cet e-mail.",
        )

    except EmailSendError:
        raise HTTPException(
            status_code=503,
            detail=(
                "Utilisateur créé, mais l'e-mail "
                "de vérification n'a pas pu être envoyé."
            ),
        )


def _manage(function, *args):
    try:
        return function(*args)
    except UserNotFoundError:
        raise HTTPException(404, "Utilisateur introuvable.") from None
    except SelfModificationError:
        raise HTTPException(
            409, "Impossible sur votre propre compte administrateur."
        ) from None


@router.get("", response_model=list[UserResponse])
def list_accounts(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    search: str | None = Query(None, max_length=255),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    return list_users(db, limit, offset, search)


@router.get("/{user_id}", response_model=UserResponse)
def get_account(
    user_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    return _manage(get_user, db, user_id)


@router.patch("/{user_id}", response_model=UserResponse)
def update_account(
    user_id: UUID,
    data: UserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    return _manage(update_user, db, admin, user_id, data)


@router.post("/{user_id}/password", status_code=status.HTTP_204_NO_CONTENT)
def reset_account_password(
    user_id: UUID,
    data: PasswordReset,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    _manage(reset_password, db, admin, user_id, data.password)


@router.post("/{user_id}/verify-email", response_model=UserResponse)
def verify_account_email(
    user_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    return _manage(mark_email_verified, db, admin, user_id)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(
    user_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    _manage(delete_user, db, admin, user_id)
