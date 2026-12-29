<<<<<<< HEAD
<<<<<<< HEAD
from datetime import datetime
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
from datetime import datetime
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.enums import PredictionStatus
from app.models.prediction import Prediction


def get_prediction_for_user(
    db: Session,
    prediction_id: UUID,
    user_id: UUID,
    *,
    for_update: bool = False,
) -> Prediction | None:
    statement = select(Prediction).where(
        Prediction.id == prediction_id,
        Prediction.user_id == user_id,
    )
    if for_update:
        statement = statement.with_for_update()
    return db.scalar(statement)


def list_predictions_for_user(
    db: Session,
    user_id: UUID,
    limit: int,
    offset: int,
) -> list[Prediction]:
    statement = (
        select(Prediction)
        .where(Prediction.user_id == user_id)
        .order_by(Prediction.created_at.desc(), Prediction.id)
        .limit(limit)
        .offset(offset)
    )
    return list(db.scalars(statement).all())


def prediction_statistics(db: Session) -> dict:
    rows = db.execute(
        select(Prediction.status, func.count(Prediction.id)).group_by(Prediction.status)
    ).all()
    counts = {status.value: count for status, count in rows}

    latency, rating, error_pct = db.execute(
        select(
            func.avg(Prediction.latency_ms),
            func.avg(Prediction.feedback_rating),
            # NULL until a real price is given, and ignored by avg().
            func.avg(
                func.abs(Prediction.predicted_price - Prediction.actual_price)
                / Prediction.actual_price
                * 100
            ),
        )
    ).one()

    def number(value):
        return None if value is None else round(float(value), 2)

    return {
        "total": sum(counts.values()),
        "success": counts.get(PredictionStatus.SUCCESS.value, 0),
        "failed": counts.get(PredictionStatus.FAILED.value, 0),
        "average_latency_ms": number(latency),
        "average_rating": number(rating),
        "mean_absolute_error_pct": number(error_pct),
    }
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13


def list_successful_predictions(
    db: Session,
    model_version_id: UUID,
    since: datetime,
) -> list[Prediction]:
    statement = select(Prediction).where(
        Prediction.model_version_id == model_version_id,
        Prediction.status == PredictionStatus.SUCCESS,
        Prediction.created_at >= since,
    )
    return list(db.scalars(statement).all())
<<<<<<< HEAD
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
