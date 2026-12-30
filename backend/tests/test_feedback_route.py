from uuid import uuid4

from app.models.enums import UserRole
from tests.test_backend_integration import make_user
from tests.test_predictions import headers


def test_feedback_export_is_for_admins(client, db_session):
    admin = make_user(db_session, f"export-{uuid4()}@example.com", UserRole.ADMIN)
    user = make_user(db_session, f"plain-{uuid4()}@example.com")

    assert client.get("/admin/feedback").status_code == 401
    assert client.get("/admin/feedback", headers=headers(user)).status_code == 403
    response = client.get("/admin/feedback", headers=headers(admin))
    assert response.status_code == 200
    assert isinstance(response.json(), list)
