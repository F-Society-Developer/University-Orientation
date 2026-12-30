"""Compare recent predictions with the training data (Population Stability Index)."""

from datetime import UTC, datetime, timedelta
from decimal import Decimal

import numpy as np
import pandas as pd
from sqlalchemy.orm import Session

from app.ml import car_model
from app.models.monitoring_run import MonitoringRun
from app.models.prediction import Prediction
from app.models.user import User
from app.repositories.model_version_repository import get_production_model
from app.repositories.prediction_repository import list_successful_predictions
from app.schemas.monitoring_run import MonitoringRunCreate
from app.services.drift_report import publish_drift_report
from app.services.monitoring_run_service import record_monitoring_run

# Usual rule of thumb: below 0.1 stable, above 0.2 the distribution has moved.
DRIFT_THRESHOLD = 0.2
NUMERIC = ("year", "km_driven", "mileage", "engine", "max_power", "seats")
# "model" is left out: too many values for a meaningful comparison.
CATEGORICAL = ("brand", "fuel", "seller_type", "transmission", "owner")
RARE_SHARE = 0.05


class NotEnoughSamplesError(Exception):
    pass


class NoProductionModelError(Exception):
    pass


def _psi(expected: np.ndarray, actual: np.ndarray) -> float:
    expected = np.clip(expected, 1e-4, None)
    actual = np.clip(actual, 1e-4, None)
    return float(np.sum((actual - expected) * np.log(actual / expected)))


def numeric_psi(reference: pd.Series, current: pd.Series) -> float:
    """Bins are the deciles of the reference."""
    reference = reference.dropna().astype(float)
    current = current.dropna().astype(float)
    inner = np.unique(np.quantile(reference, np.linspace(0.1, 0.9, 9)))
    edges = np.concatenate(([-np.inf], inner, [np.inf]))
    return _psi(
        np.histogram(reference, edges)[0] / len(reference),
        np.histogram(current, edges)[0] / len(current),
    )


def categorical_psi(reference: pd.Series, current: pd.Series) -> float:
    """Rare and unseen categories are grouped together."""
    shares = reference.value_counts(normalize=True)
    common = list(shares[shares >= RARE_SHARE].index)

    def distribution(series: pd.Series) -> np.ndarray:
        grouped = series.where(series.isin(common), "other")
        return (
            grouped.value_counts(normalize=True)
            .reindex([*common, "other"], fill_value=0)
            .to_numpy()
        )

    return _psi(distribution(reference), distribution(current))


def _actual_price_error(predictions: list[Prediction]) -> dict:
    errors = [
        abs(float(p.predicted_price - p.actual_price)) / float(p.actual_price) * 100
        for p in predictions
        if p.actual_price is not None
    ]
    return {
        "actual_price_count": len(errors),
        "mean_absolute_error_pct": round(sum(errors) / len(errors), 2)
        if errors
        else None,
    }


def run_drift_check(
    db: Session,
    actor: User | None = None,
    days: int = 30,
    min_samples: int = 50,
) -> MonitoringRun:
    model = get_production_model(db)
    if model is None:
        raise NoProductionModelError()

    end = datetime.now(UTC)
    start = end - timedelta(days=days)
    predictions = list_successful_predictions(db, start)
    if len(predictions) < min_samples:
        raise NotEnoughSamplesError(len(predictions))

    pipeline, version = car_model.load_model()
    if version != model.version:
        raise car_model.ModelUnavailableError(
            "Le fichier du modèle ne correspond pas au modèle en production."
        )

    reference = car_model.training_data()
    current = pd.DataFrame([p.input_snapshot for p in predictions])
    scores = {c: numeric_psi(reference[c], current[c]) for c in NUMERIC}
    scores |= {c: categorical_psi(reference[c], current[c]) for c in CATEGORICAL}

    reference_prices = pd.Series(pipeline.predict(reference[car_model.features()]))
    # Priced again: the stored prices may come from an older model.
    current_prices = pd.Series(pipeline.predict(current[car_model.features()]))
    prediction_score = numeric_psi(reference_prices, current_prices)
    data_score = max(scores.values())

    report_uri = publish_drift_report(
        reference.assign(predicted_price=reference_prices.to_numpy()),
        current.assign(predicted_price=current_prices.to_numpy()),
        numeric=[*NUMERIC, "predicted_price"],
        categorical=list(CATEGORICAL),
        threshold=DRIFT_THRESHOLD,
    )

    return record_monitoring_run(
        db,
        MonitoringRunCreate(
            model_version_id=model.id,
            environment=model.environment,
            period_start=start,
            period_end=end,
            sample_count=len(predictions),
            data_drift_detected=data_score > DRIFT_THRESHOLD,
            prediction_drift_detected=prediction_score > DRIFT_THRESHOLD,
            data_drift_score=Decimal(str(round(data_score, 4))),
            prediction_drift_score=Decimal(str(round(prediction_score, 4))),
            feature_drift={name: round(value, 4) for name, value in scores.items()},
            performance_metrics=_actual_price_error(predictions),
            report_uri=report_uri,
        ),
        actor=actor,
    )
