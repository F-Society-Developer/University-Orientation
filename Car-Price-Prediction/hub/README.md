---
library_name: scikit-learn
tags:
  - tabular-regression
  - used-car-prices
  - scikit-learn
pipeline_tag: tabular-regression
---

# Car price prediction pipeline

This repository contains the trained scikit-learn pipeline from the
`Car-Price-Prediction` project. It predicts used-car listing prices in Indian
rupees from vehicle specifications. The complete preprocessing pipeline is
included in `model.joblib`; callers should pass the original feature columns.

## Model and evaluation

The selected estimator is a `RandomForestRegressor` wrapped in a
`TransformedTargetRegressor` that learns `log1p(selling_price)` and converts
predictions back with `expm1`. Numeric features use median imputation and
standard scaling. Categorical features use one-hot encoding with infrequent
categories grouped. The model was selected using five-fold cross-validation
on the training split; the reported test metrics are in `metrics.json`.

Input columns:

`year`, `km_driven`, `mileage`, `engine`, `max_power`, `seats`, `brand`,
`model`, `fuel`, `seller_type`, `transmission`, `owner`.

## Usage

```python
import joblib
import pandas as pd
from huggingface_hub import hf_hub_download

model_path = hf_hub_download(
    repo_id="OWNER/REPOSITORY",
    filename="model.joblib",
    repo_type="model",
)
model = joblib.load(model_path)
vehicle = pd.DataFrame([{
    "year": 2016,
    "km_driven": 45000,
    "mileage": 20.0,
    "engine": 1200.0,
    "max_power": 80.0,
    "seats": 5,
    "brand": "Maruti",
    "model": "Swift",
    "fuel": "Petrol",
    "seller_type": "Individual",
    "transmission": "Manual",
    "owner": "First Owner",
}])
price_inr = float(model.predict(vehicle)[0])
```

## Data and limitations

The model was trained from the CarDekho vehicle listing dataset described in
the project README. It reflects Indian listing prices in the source data and
is not calibrated for Madagascar or other markets. Predictions are estimates,
not sale-price guarantees.

`model.joblib` is a Python pickle-based artifact. Load it only from a
repository and revision you trust, and use compatible Python, scikit-learn,
NumPy, SciPy, and joblib versions. This artifact is for regression inference;
it is not a hosted inference endpoint.
