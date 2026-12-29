"""One command from raw data to the model in production.

<<<<<<< HEAD
    python -m app.ml.pipeline [--force]
=======
    python -m app.ml.pipeline [--force | --register-only]
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13

Steps: ingestion checks, cleaning, training and evaluation, quality gate,
registration. Logs go to the console and to logs/pipeline.log.
"""

import argparse
import contextlib
import importlib
import io
import logging
import sys
import time
from pathlib import Path

import pandas as pd

from app.db.session import SessionLocal
from app.ml import car_model
from app.repositories.model_version_repository import get_production_model
from app.services.model_version_service import sync_model_from_artifact

LOG_FILE = Path(__file__).resolve().parents[2] / "logs" / "pipeline.log"
REQUIRED_COLUMNS = {
    "name",
    "year",
    "selling_price",
    "km_driven",
    "fuel",
    "seller_type",
    "transmission",
    "owner",
    "mileage",
    "engine",
    "max_power",
    "seats",
}
MIN_ROWS = 1000
# A new model may not be more than 10 % worse than the one in production.
MAX_DEGRADATION = 1.10
ARTIFACTS = ("model.joblib", "metrics.json")

logger = logging.getLogger("pipeline")


class PipelineError(Exception):
    pass


def ingest(path: Path) -> int:
    df = pd.read_csv(path)
    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise PipelineError(f"Missing columns: {sorted(missing)}")
    if len(df) < MIN_ROWS:
        raise PipelineError(f"Only {len(df)} rows, at least {MIN_ROWS} expected")
    if (df["selling_price"] <= 0).any():
        raise PipelineError("Some selling prices are not positive")
    return len(df)


def _result(metrics: dict, name: str) -> dict:
    return next(r for r in metrics["resultats"] if r["modele"].startswith(name))


def rejection_reason(metrics: dict, production: dict | None) -> str | None:
    best = _result(metrics, metrics["meilleur"])["mae_test"]
    baseline = _result(metrics, "Référence")["mae_test"]
    if best >= baseline:
        return f"MAE {best} is not better than the baseline {baseline}"
    if production and production.get("resultats"):
        current = _result(production, production["meilleur"])["mae_test"]
        if best > current * MAX_DEGRADATION:
            return f"MAE {best} is much worse than production {current}"
    return None


def _train() -> None:
    sys.path.insert(0, str(car_model.CAR_PROJECT_DIR / "src"))
    train = importlib.import_module("train")
    output = io.StringIO()
    with contextlib.redirect_stdout(output):
        train.main()
    for line in output.getvalue().splitlines():
        logger.info("train | %s", line)


def run(force: bool = False) -> None:
    started = time.perf_counter()
    source = car_model.CAR_PROJECT_DIR / "data" / "cars.csv"
    logger.info("ingestion | %s rows from %s", ingest(source), source.name)
    logger.info("cleaning | %s rows kept", len(car_model.training_data()))

    with SessionLocal() as db:
        production = get_production_model(db)  # fails early if the DB is down
        production_metrics = production.metrics if production else None

        folder = car_model.CAR_PROJECT_DIR / "models"
        previous = {
            name: (folder / name).read_bytes()
            for name in ARTIFACTS
            if (folder / name).exists()
        }
        _train()

        reason = rejection_reason(car_model.load_metrics(), production_metrics)
        if reason and not force:
            for name, content in previous.items():
                (folder / name).write_bytes(content)
            raise PipelineError(f"Model rejected, previous files restored: {reason}")

        model = sync_model_from_artifact(db)
        logger.info("registration | version %s is in production", model.version)

    logger.info("done in %.0f s. Restart the API to load the model.", time.perf_counter() - started)


<<<<<<< HEAD
def main() -> None:
    parser = argparse.ArgumentParser(description="Train and deploy the car price model")
    parser.add_argument("--force", action="store_true", help="skip the quality gate")
    force = parser.parse_args().force
=======
def register() -> None:
    """Put the existing model file in production, without training."""
    with SessionLocal() as db:
        model = sync_model_from_artifact(db)
        logger.info("registration | version %s is in production", model.version)


def main() -> None:
    parser = argparse.ArgumentParser(description="Train and deploy the car price model")
    parser.add_argument("--force", action="store_true", help="skip the quality gate")
    parser.add_argument(
        "--register-only", action="store_true", help="register the existing model file"
    )
    args = parser.parse_args()
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13

    LOG_FILE.parent.mkdir(exist_ok=True)
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
        handlers=[logging.StreamHandler(), logging.FileHandler(LOG_FILE, encoding="utf-8")],
    )
    try:
<<<<<<< HEAD
        run(force)
=======
        if args.register_only:
            register()
        else:
            run(args.force)
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
    except Exception:
        logger.exception("Pipeline failed")
        sys.exit(1)


if __name__ == "__main__":
    main()
