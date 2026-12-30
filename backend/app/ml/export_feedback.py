"""Write real sale prices reported by users as listings, for review.

    python -m app.ml.export_feedback feedback.csv

Nothing is added to the training data automatically: check the file, append the
good rows to cars.csv, then `dvc add`, `dvc repro` and `dvc push`.
"""

import argparse
from pathlib import Path

import pandas as pd
from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.prediction import Prediction

# A reported price this far from the estimate is probably a typing mistake.
MIN_RATIO, MAX_RATIO = 0.5, 2.0
COPIED = ("year", "km_driven", "fuel", "seller_type", "transmission", "owner")
TECHNICAL = ("mileage", "engine", "max_power", "seats")


def to_rows(predictions) -> pd.DataFrame:
    """Same column names as cars.csv. No information about the user."""
    rows = []
    for prediction in predictions:
        if not prediction.actual_price or not prediction.predicted_price:
            continue
        ratio = float(prediction.actual_price) / float(prediction.predicted_price)
        if not MIN_RATIO <= ratio <= MAX_RATIO:
            continue
        car = prediction.input_snapshot
        rows.append(
            {
                "name": f"{car['brand']} {car['model']}",
                "selling_price": int(prediction.actual_price),
                **{key: car[key] for key in (*COPIED, *TECHNICAL)},
            }
        )
    return pd.DataFrame(rows, columns=["name", "selling_price", *COPIED, *TECHNICAL])


def main() -> None:
    parser = argparse.ArgumentParser(description="Export reported sale prices")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()

    with SessionLocal() as db:
        statement = select(Prediction).where(Prediction.actual_price.is_not(None))
        rows = to_rows(db.scalars(statement))
    rows.to_csv(args.output, index=False)
    print(f"{len(rows)} listings written to {args.output}")


if __name__ == "__main__":
    main()
