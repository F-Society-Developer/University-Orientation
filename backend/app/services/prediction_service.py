import hashlib
import json
import logging
import time
from datetime import UTC, datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy.orm import Session

from app.core.audit_events import AuditEventType
from app.ml import car_model
from app.models.enums import ModelStatus, PredictionSource, PredictionStatus
from app.models.prediction import Prediction
from app.models.user import User
from app.repositories.model_version_repository import get_model_version_by_version
from app.repositories.prediction_repository import get_prediction_for_user
from app.schemas.prediction import PredictionFeedbackRequest, PredictionRequest
from app.services.audit_event_service import record_audit_event
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
from app.services.exchange_rate_service import (
    ExchangeRateUnavailableError,
    get_inr_to_mga_rate,
)
<<<<<<< HEAD
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13

logger = logging.getLogger(__name__)


class PredictionNotFoundError(Exception):
    pass


class FeedbackAlreadyExistsError(Exception):
    pass


class PredictionFailedError(Exception):
    pass


class InvalidOptionError(Exception):
    pass


def build_input_hash(snapshot: dict) -> str:
    serialized = json.dumps(
        snapshot, sort_keys=True, separators=(",", ":"), ensure_ascii=False
    )
    return hashlib.sha256(serialized.encode("utf-8")).hexdigest()


def create_prediction(
    db: Session,
    current_user: User,
    data: PredictionRequest,
) -> Prediction:
    allowed = car_model.options()
    for name in ("fuel", "seller_type", "transmission", "owner"):
        if getattr(data, name) not in allowed[name]:
            raise InvalidOptionError(f"{name} : valeurs possibles {allowed[name]}")

    _, version = car_model.load_model()
    registered = get_model_version_by_version(db, version)
    if registered is None or registered.status != ModelStatus.PRODUCTION:
        raise car_model.ModelUnavailableError("Aucun modèle en production.")

    features = car_model.complete_features(data.model_dump())
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
    try:
        rate = get_inr_to_mga_rate()
    except ExchangeRateUnavailableError:
        rate = None  # the INR price does not depend on it
    prediction = Prediction(
        exchange_rate=rate,
<<<<<<< HEAD
=======
    prediction = Prediction(
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
        user_id=current_user.id,
        model_version_id=registered.id,
        input_snapshot=features,
        input_hash=build_input_hash(features),
        source=PredictionSource.API,
    )

    started = time.perf_counter()
    failure = None
    try:
        price = car_model.predict_price(features)
        prediction.predicted_price = Decimal(str(round(price, 2)))
        prediction.status = PredictionStatus.SUCCESS
    except Exception as error:
        logger.exception("Prediction failed")
        failure = error
        prediction.status = PredictionStatus.FAILED
        prediction.error_message = type(error).__name__
    prediction.latency_ms = round((time.perf_counter() - started) * 1000)

    db.add(prediction)
    db.flush()
    record_audit_event(
        db,
        event_type=AuditEventType.PREDICTION_CREATED,
        actor_user_id=current_user.id,
        entity_type="prediction",
        entity_id=prediction.id,
        action="create",
        new_values={"status": prediction.status.value},
    )
    db.commit()

    if failure is not None:
        raise PredictionFailedError() from failure

    db.refresh(prediction)
    return prediction


def get_user_prediction(
    db: Session,
    prediction_id: UUID,
    current_user: User,
) -> Prediction:
    prediction = get_prediction_for_user(db, prediction_id, current_user.id)
    if prediction is None:
        raise PredictionNotFoundError()
    return prediction


def add_prediction_feedback(
    db: Session,
    prediction_id: UUID,
    current_user: User,
    data: PredictionFeedbackRequest,
) -> Prediction:
    prediction = get_prediction_for_user(
        db, prediction_id, current_user.id, for_update=True
    )
    if prediction is None:
        raise PredictionNotFoundError()
    if prediction.feedback_at is not None:
        raise FeedbackAlreadyExistsError()

    prediction.feedback_rating = data.rating
    prediction.feedback_comment = data.comment
    prediction.actual_price = data.actual_price
    prediction.feedback_at = datetime.now(UTC)
    db.flush()
    record_audit_event(
        db,
        event_type=AuditEventType.PREDICTION_FEEDBACK_ADDED,
        actor_user_id=current_user.id,
        entity_type="prediction",
        entity_id=prediction.id,
        action="feedback",
        new_values={"feedback_rating": data.rating},
    )
    db.commit()
    db.refresh(prediction)
    return prediction
