"""Quality gate for CI: reject a model worse than the one in production.

    MODEL_INFO_URL=https://host/model/info python -m app.ml.check_model

Without MODEL_INFO_URL, the model is only compared with the baseline.
"""

import json
import os
import sys
from urllib.request import urlopen

from app.ml import car_model
from app.ml.pipeline import rejection_reason


def production_metrics(url: str | None) -> dict | None:
    if not url:
        return None
    try:
        with urlopen(url, timeout=60) as response:
            return json.load(response).get("metrics")
    except (OSError, ValueError) as error:
        print(f"Production metrics unavailable: {error}")
        return None


def main() -> None:
    production = production_metrics(os.getenv("MODEL_INFO_URL"))
    reason = rejection_reason(car_model.load_metrics(), production)
    if reason:
        sys.exit(f"Model rejected: {reason}")
    print("Model accepted")


if __name__ == "__main__":
    main()
