<<<<<<< HEAD
from decimal import Decimal
from uuid import uuid4

import pytest
=======
from uuid import uuid4

>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
from sqlalchemy import select

from app.models.audit_event import AuditEvent
from app.models.enums import UserRole
<<<<<<< HEAD
from app.services import prediction_service
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
from app.services.token_service import create_access_token
from tests.test_backend_integration import make_user

CAR = {
    "brand": "Maruti",
    "model": "Swift",
    "year": 2015,
    "km_driven": 60000,
    "fuel": "Diesel",
    "seller_type": "Individual",
    "transmission": "Manual",
    "owner": "First Owner",
}


<<<<<<< HEAD
@pytest.fixture(autouse=True)
def fixed_rate(monkeypatch):
    """No network in tests."""
    monkeypatch.setattr(
        prediction_service, "get_inr_to_mga_rate", lambda: Decimal("50")
    )


=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
def headers(user):
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}


def test_catalog(client):
    assert "Maruti" in client.get("/catalog/brands").json()
    assert "Swift" in client.get("/catalog/brands/Maruti/models").json()
    details = client.get("/catalog/brands/Maruti/models/Swift").json()
    assert details["typical"]["engine"] > 0
    assert client.get("/catalog/brands/Nope/models").status_code == 404


def test_predict_history_feedback_and_stats(client, db_session):
    admin = make_user(db_session, f"admin-{uuid4()}@example.com", UserRole.ADMIN)
    user = make_user(db_session, f"user-{uuid4()}@example.com")
    other = make_user(db_session, f"other-{uuid4()}@example.com")

    assert client.post("/predictions", json=CAR).status_code == 401
    assert client.post("/admin/models/sync", headers=headers(user)).status_code == 403

    synced = client.post("/admin/models/sync", headers=headers(admin))
    assert synced.status_code == 200, synced.text
    assert synced.json()["status"] == "production"

    created = client.post("/predictions", json=CAR, headers=headers(user))
    assert created.status_code == 201, created.text
    body = created.json()
<<<<<<< HEAD
    assert body["currency"] == "INR"
    assert float(body["predicted_price_mga"]) == pytest.approx(
        float(body["predicted_price"]) * 50
    )
    assert float(body["exchange_rate"]) == 50
=======
    assert float(body["predicted_price"]) > 0
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
    assert body["input_snapshot"]["engine"] > 0
    assert db_session.scalar(
        select(AuditEvent).where(AuditEvent.event_type == "PREDICTION_CREATED")
    )

    for change in ({"brand": "Nope"}, {"fuel": "Water"}):
        response = client.post(
            "/predictions", json={**CAR, **change}, headers=headers(user)
        )
        assert response.status_code == 422

    path = f"/predictions/{body['id']}"
    assert len(client.get("/predictions", headers=headers(user)).json()) == 1
    assert client.get("/predictions", headers=headers(other)).json() == []
    assert client.get(path, headers=headers(other)).status_code == 404

    feedback = f"{path}/feedback"
    assert client.post(feedback, json={}, headers=headers(user)).status_code == 422
    assert (
        client.post(feedback, json={"rating": 5}, headers=headers(other)).status_code
        == 404
    )
    payload = {"rating": 4, "actual_price": body["predicted_price"]}
    assert client.post(feedback, json=payload, headers=headers(user)).status_code == 200
    assert client.post(feedback, json=payload, headers=headers(user)).status_code == 409

    stats = client.get("/admin/stats", headers=headers(admin)).json()
    assert stats["predictions"]["success"] >= 1
    assert stats["predictions"]["average_rating"] is not None
