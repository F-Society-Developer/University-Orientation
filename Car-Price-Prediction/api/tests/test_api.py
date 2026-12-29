"""Endpoint tests against the actual trained model artifact."""
import os
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from api.main import create_app

ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = ROOT / "models" / "model.joblib"

CAR = {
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
}


class PredictionApiTests(unittest.TestCase):
    def setUp(self):
        model_path = str(MODEL_PATH) if MODEL_PATH.is_file() else ""
        self.env = patch.dict(os.environ, {"MODEL_PATH": model_path})
        self.env.start()
        self.addCleanup(self.env.stop)
        self.app = create_app()
        self.client_context = TestClient(self.app)
        self.client = self.client_context.__enter__()
        self.addCleanup(self.client_context.__exit__, None, None, None)

    def test_root_health_and_model_info(self):
        self.assertEqual(self.client.get("/").status_code, 200)
        self.assertEqual(self.client.get("/docs").status_code, 200)
        self.assertEqual(self.client.get("/openapi.json").status_code, 200)
        self.assertEqual(self.client.get("/health").json(), {
            "status": "ok",
            "model_loaded": True,
        })
        info = self.client.get("/model-info").json()
        self.assertEqual(info["framework"], "scikit-learn")
        self.assertEqual(info["model_type"], "TransformedTargetRegressor")
        self.assertTrue(info["revision"])

    def test_predict_uses_the_trained_pipeline(self):
        response = self.client.post("/predict", json=CAR)
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertGreater(body["estimated_price_inr"], 0)
        self.assertEqual(body["currency"], "INR")

        incomplete_technical_data = {
            **CAR,
            "mileage": None,
            "engine": None,
            "max_power": None,
            "seats": None,
        }
        self.assertEqual(self.client.post("/predict", json=incomplete_technical_data).status_code, 200)

    def test_predict_rejects_missing_and_unknown_features(self):
        missing = dict(CAR)
        del missing["year"]
        self.assertEqual(self.client.post("/predict", json=missing).status_code, 422)

        unknown = {**CAR, "extra_feature": 1}
        self.assertEqual(self.client.post("/predict", json=unknown).status_code, 422)


if __name__ == "__main__":
    unittest.main()
