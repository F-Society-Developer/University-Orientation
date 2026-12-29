from uuid import uuid4

from sqlalchemy import select

from app.models.audit_event import AuditEvent
from app.models.enums import UserRole
from app.models.prediction import Prediction
from app.models.user import User
from tests.test_backend_integration import make_model, make_user
from tests.test_predictions import headers


def test_admin_manages_accounts(client, db_session):
    admin = make_user(db_session, f"admin-{uuid4()}@example.com", UserRole.ADMIN)
    user = make_user(db_session, f"managed-{uuid4()}@example.com", verified=False)
    path = f"/admin/users/{user.id}"
    auth = headers(admin)

    assert client.get("/admin/users", headers=headers(user)).status_code == 403
    listed = client.get("/admin/users", params={"search": user.email}, headers=auth)
    assert [item["id"] for item in listed.json()] == [str(user.id)]
    assert client.get(f"/admin/users/{uuid4()}", headers=auth).status_code == 404

    assert client.post(f"{path}/verify-email", headers=auth).json()[
        "email_verified_at"
    ]
    reset = {"password": "new-password-123"}
    assert client.post(f"{path}/password", json=reset, headers=auth).status_code == 204
    login = {"email": user.email, **reset}
    assert client.post("/auth/login", json=login).status_code == 200

    assert client.patch(path, json={"role": None}, headers=auth).status_code == 422
    updated = client.patch(path, json={"is_active": False}, headers=auth)
    assert updated.json()["is_active"] is False
    assert client.post("/auth/login", json=login).status_code == 403


def test_admin_cannot_lock_themselves_out(client, db_session):
    admin = make_user(db_session, f"self-{uuid4()}@example.com", UserRole.ADMIN)
    path = f"/admin/users/{admin.id}"
    auth = headers(admin)

    for change in ({"role": "user"}, {"is_active": False}):
        assert client.patch(path, json=change, headers=auth).status_code == 409
    assert client.delete(path, headers=auth).status_code == 409
    renamed = client.patch(path, json={"first_name": "Ada"}, headers=auth)
    assert renamed.status_code == 200


def test_delete_removes_predictions_and_keeps_audit(client, db_session):
    admin = make_user(db_session, f"deleter-{uuid4()}@example.com", UserRole.ADMIN)
    user = make_user(db_session, f"gone-{uuid4()}@example.com")
    user_id = user.id
    model = make_model(db_session)
    db_session.add(
        Prediction(
            user_id=user_id,
            model_version_id=model.id,
            input_snapshot={},
            input_hash="0" * 64,
            status="success",
            source="api",
<<<<<<< HEAD
            exchange_rate=1,
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
        )
    )
    event = AuditEvent(event_type="USER_LOGIN", actor_user_id=user_id)
    db_session.add(event)
    db_session.commit()
    event_id = event.id

    response = client.delete(f"/admin/users/{user_id}", headers=headers(admin))
    assert response.status_code == 204
    db_session.expire_all()
    assert db_session.get(User, user_id) is None
    assert not db_session.scalars(
        select(Prediction).where(Prediction.user_id == user_id)
    ).all()
    assert db_session.get(AuditEvent, event_id).actor_user_id is None
