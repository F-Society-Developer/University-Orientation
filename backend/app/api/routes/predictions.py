from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user, get_db
from app.ml.car_model import ModelUnavailableError, UnknownCarError
from app.models.user import User
from app.repositories.prediction_repository import list_predictions_for_user
from app.schemas.prediction import (
    PredictionFeedbackRequest,
    PredictionRequest,
    PredictionResponse,
)
from app.services.exchange_rate_service import ExchangeRateUnavailableError
from app.services.prediction_service import (
    FeedbackAlreadyExistsError,
    InvalidOptionError,
    PredictionFailedError,
    PredictionNotFoundError,
    add_prediction_feedback,
    create_prediction,
    get_user_prediction,
)

router = APIRouter(prefix="/predictions", tags=["Predictions"])


@router.post(
    "",
    response_model=PredictionResponse,
    status_code=status.HTTP_201_CREATED,
)
def predict(
    data: PredictionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_prediction(db, current_user, data)
    except UnknownCarError:
        raise HTTPException(422, "Marque ou modèle inconnu.") from None
    except InvalidOptionError as error:
        raise HTTPException(422, str(error)) from None
    except (ModelUnavailableError, ExchangeRateUnavailableError) as error:
        raise HTTPException(503, str(error)) from None
    except PredictionFailedError:
        raise HTTPException(500, "La prédiction a échoué.") from None


@router.get("", response_model=list[PredictionResponse])
def history(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return list_predictions_for_user(db, current_user.id, limit, offset)


@router.get("/{prediction_id}", response_model=PredictionResponse)
def get_one(
    prediction_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_user_prediction(db, prediction_id, current_user)
    except PredictionNotFoundError:
        raise HTTPException(404, "Prédiction introuvable.") from None


@router.post("/{prediction_id}/feedback", response_model=PredictionResponse)
def feedback(
    prediction_id: UUID,
    data: PredictionFeedbackRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return add_prediction_feedback(db, prediction_id, current_user, data)
    except PredictionNotFoundError:
        raise HTTPException(404, "Prédiction introuvable.") from None
    except FeedbackAlreadyExistsError:
        raise HTTPException(409, "Un feedback a déjà été enregistré.") from None
