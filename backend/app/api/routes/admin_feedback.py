from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import get_db, require_admin
from app.ml.export_feedback import to_rows
from app.models.prediction import Prediction
from app.models.user import User

router = APIRouter(prefix="/admin/feedback", tags=["Admin Feedback"])


@router.get("")
def export_feedback(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
) -> list[dict]:
    """Reported sale prices as listings, without any information about users."""
    statement = select(Prediction).where(Prediction.actual_price.is_not(None))
    return to_rows(db.scalars(statement)).to_dict("records")
