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
from app.ml.car_model import ModelUnavailableError
from app.models.user import User
from app.schemas.monitoring_run import (
    MonitoringRunCreate,
    MonitoringRunResponse,
)
from app.services.drift_service import (
    NoProductionModelError,
    NotEnoughSamplesError,
    run_drift_check,
)
from app.services.monitoring_run_service import (
    MonitoringModelNotFoundError,
    get_all_monitoring_runs,
    record_monitoring_run,
)

router = APIRouter(
    prefix="/admin/monitoring",
    tags=["Admin Monitoring"],
)


@router.get(
    "",
    response_model=list[MonitoringRunResponse],
)
def get_monitoring(
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    return get_all_monitoring_runs(db)


@router.post(
    "",
    response_model=MonitoringRunResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_monitoring(
    data: MonitoringRunCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    try:
        return record_monitoring_run(db, data, actor=admin)
    except MonitoringModelNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Version de modèle introuvable.",
        ) from None


@router.post(
    "/run",
    response_model=MonitoringRunResponse,
    status_code=status.HTTP_201_CREATED,
)
def run_monitoring(
    days: int = Query(30, ge=1, le=365),
    min_samples: int = Query(50, ge=10),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Compute drift of the production model from the recent predictions."""
    try:
        return run_drift_check(db, admin, days, min_samples)
    except NoProductionModelError:
        raise HTTPException(404, "Aucun modèle en production.") from None
    except NotEnoughSamplesError as error:
        raise HTTPException(
            409, f"Pas assez de prédictions : {error.args[0]} sur {min_samples}."
        ) from None
    except ModelUnavailableError as error:
        raise HTTPException(503, str(error)) from None
