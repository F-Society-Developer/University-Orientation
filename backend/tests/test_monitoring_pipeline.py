from uuid import uuid4

import pandas as pd

from app.ml.pipeline import rejection_reason
from app.models.enums import UserRole
from app.services.drift_service import categorical_psi, numeric_psi
from tests.test_backend_integration import make_user
from tests.test_predictions import CAR, fixed_rate, headers  # noqa: F401


def test_psi():
    reference = pd.Series(range(1000))
    assert numeric_psi(reference, reference) < 0.01
    assert numeric_psi(reference, pd.Series(range(900, 1000))) > 0.2
    fuels = pd.Series(["Diesel", "Petrol"] * 50)
    assert categorical_psi(fuels, fuels) < 0.01
    assert categorical_psi(fuels, pd.Series(["CNG"] * 20)) > 0.2


def test_quality_gate():
    def metrics(mae):
        return {
            "meilleur": "Forest",
            "resultats": [
                {"modele": "Référence", "mae_test": 100},
                {"modele": "Forest", "mae_test": mae},
            ],
        }

    assert rejection_reason(metrics(50), None) is None
    assert rejection_reason(metrics(54), metrics(50)) is None
    assert "baseline" in rejection_reason(metrics(100), None)
    assert "production" in rejection_reason(metrics(60), metrics(50))


def test_drift_run(client, db_session):
    admin = make_user(db_session, f"drift-{uuid4()}@example.com", UserRole.ADMIN)
    auth = headers(admin)
    assert client.post("/admin/models/sync", headers=auth).status_code == 200
    for _ in range(10):
        assert client.post("/predictions", json=CAR, headers=auth).status_code == 201

    path = "/admin/monitoring/run"
    too_few = client.post(path, params={"min_samples": 100000}, headers=auth)
    assert too_few.status_code == 409

    response = client.post(path, params={"min_samples": 10}, headers=auth)
    assert response.status_code == 201, response.text
    body = response.json()
    assert body["sample_count"] >= 10
    assert body["data_drift_detected"] is True  # ten identical cars
    assert "year" in body["feature_drift"]
