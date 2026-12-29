"""Access to the Car-Price-Prediction project: trained model, metrics and data."""

import hashlib
import importlib.util
import json
import os
from functools import lru_cache
from pathlib import Path

import joblib
import pandas as pd

CAR_PROJECT_DIR = Path(
    os.getenv("CAR_PROJECT_DIR")
    or Path(__file__).resolve().parents[3] / "Car-Price-Prediction"
)

TECHNICAL_FIELDS = ("mileage", "engine", "max_power", "seats")


class ModelUnavailableError(Exception):
    pass


class UnknownCarError(Exception):
    pass


@lru_cache
def _prepare():
    """The training project's own cleaning code, so both sides stay identical."""
    spec = importlib.util.spec_from_file_location(
        "car_prepare", CAR_PROJECT_DIR / "src" / "prepare.py"
    )
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@lru_cache
def _data() -> pd.DataFrame:
    try:
        return _prepare().load_clean()
    except OSError as error:
        raise ModelUnavailableError("Données des voitures introuvables.") from error


@lru_cache
def load_model():
    """Return (pipeline, version). The version identifies the model file."""
    path = CAR_PROJECT_DIR / "models" / "model.joblib"
    try:
        version = hashlib.sha256(path.read_bytes()).hexdigest()[:12]
        return joblib.load(path), version
    except OSError as error:
        raise ModelUnavailableError("Fichier du modèle introuvable.") from error


def load_metrics() -> dict:
    path = CAR_PROJECT_DIR / "models" / "metrics.json"
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except OSError as error:
        raise ModelUnavailableError("Métriques du modèle introuvables.") from error


def brands() -> list[str]:
    return sorted(_data()["brand"].dropna().unique())


def models_of(brand: str) -> list[str]:
    df = _data()
    names = sorted(df.loc[df["brand"] == brand, "model"].dropna().unique())
    if not names:
        raise UnknownCarError()
    return names


def car_details(brand: str, model: str) -> dict:
    """Typical values and observed options for one brand and model."""
    df = _data()
    rows = df[(df["brand"] == brand) & (df["model"] == model)]
    if rows.empty:
        raise UnknownCarError()

    typical = {}
    for column in ("year", *TECHNICAL_FIELDS):
        value = rows[column].median()
        typical[column] = float(df[column].median() if pd.isna(value) else value)

    return {
        "brand": brand,
        "model": model,
        "listings": len(rows),
        "typical": typical,
        "fuels": sorted(rows["fuel"].unique()),
        "transmissions": sorted(rows["transmission"].unique()),
    }


def options() -> dict:
    df = _data()
    return {
        "fuel": sorted(df["fuel"].unique()),
        "seller_type": sorted(df["seller_type"].unique()),
        "transmission": sorted(df["transmission"].unique()),
        "owner": sorted(df["owner"].unique()),
        "year_min": int(df["year"].min()),
        "year_max": int(df["year"].max()),
    }


def complete_features(data: dict) -> dict:
    """Fill missing technical values with the typical ones for this car."""
    typical = car_details(data["brand"], data["model"])["typical"]
    return {
        key: typical[key] if value is None and key in TECHNICAL_FIELDS else value
        for key, value in data.items()
    }


def predict_price(features: dict) -> float:
    pipeline, _ = load_model()
    row = pd.DataFrame([features])[_prepare().FEATURES]
    return float(pipeline.predict(row)[0])
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13


def training_data() -> pd.DataFrame:
    """The cleaned listings the model is trained on."""
    return _data()


def features() -> list[str]:
    return _prepare().FEATURES
<<<<<<< HEAD
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
