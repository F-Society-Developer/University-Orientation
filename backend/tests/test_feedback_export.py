from types import SimpleNamespace

from app.ml.export_feedback import to_rows

CAR = {
    "brand": "Maruti",
    "model": "Swift",
    "year": 2015,
    "km_driven": 60000,
    "fuel": "Diesel",
    "seller_type": "Individual",
    "transmission": "Manual",
    "owner": "First Owner",
    "mileage": 23.4,
    "engine": 1248,
    "max_power": 74,
    "seats": 5,
}


def prediction(actual, predicted=400000):
    return SimpleNamespace(
        input_snapshot=CAR, predicted_price=predicted, actual_price=actual
    )


def test_keeps_only_plausible_reported_prices():
    rows = to_rows(
        [prediction(450000), prediction(None), prediction(10), prediction(9_000_000)]
    )
    assert rows["selling_price"].tolist() == [450000]
    assert rows["name"].tolist() == ["Maruti Swift"]
