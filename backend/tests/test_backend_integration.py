from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest
from sqlalchemy import select

from app.models.audit_event import AuditEvent
from app.models.enums import (
    Environment,
    ModelStatus,
    TrainingType,
    UserRole,
)
from app.models.model_version import ModelVersion
from app.models.user import User
from app.services import auth_service
from app.services.auth_service import (
    EmailNotVerifiedError,
    InvalidCredentialsError,
    authenticate_user,
)
from app.services.email_service import EmailDeliveryError
from app.services.otp_service import (
    OTPBlockedError,
    OTPCooldownError,
    OTPExpiredError,
    OTPInvalidError,
    create_email_verification_otp,
    verify_email_otp,
)
from app.services.token_service import create_access_token


def make_user(db, email, role=UserRole.STUDENT, verified=True):
    user = User(
        email=email,
        password_hash="$argon2id$test-placeholder",
        role=role,
        is_active=True,
        email_verified_at=datetime.now(UTC) if verified else None,
    )
    db.add(user)
    db.flush()
    return user


def make_model(db, status=ModelStatus.CANDIDATE):
    model = ModelVersion(
        name="Integration model",
        version=f"t-{uuid4().hex[:20]}",
        status=status,
        training_type=TrainingType.INITIAL,
        environment=Environment.DEVELOPMENT,
    )
    db.add(model)
    db.flush()
    return model


def test_register_and_login_audit_and_public_role(client, db_session, monkeypatch):
    delivered = []
    monkeypatch.setattr(
        auth_service,
        "send_verification_email",
        lambda email, otp, first_name=None: delivered.append(otp),
    )
    response = client.post(
        "/auth/register",
        json={"email": "New.User@example.com", "password": "CorrectPass9"},
    )
    assert response.status_code == 201
    created = db_session.scalar(
        select(User).where(User.email == "new.user@example.com")
    )
    assert created.role == UserRole.STUDENT
    assert len(delivered) == 1
    assert db_session.scalar(
        select(AuditEvent).where(AuditEvent.event_type == "USER_CREATED")
    )

    with pytest.raises(EmailNotVerifiedError):
        authenticate_user(db_session, created.email, "CorrectPass9")

    otp = delivered[0]
    verify_email_otp(created, otp)
    db_session.commit()
    authenticated = authenticate_user(db_session, created.email, "CorrectPass9")
    assert authenticated.id == created.id
    assert db_session.scalar(
        select(AuditEvent).where(AuditEvent.event_type == "USER_LOGIN")
    )
    with pytest.raises(InvalidCredentialsError):
        authenticate_user(db_session, created.email, "WrongPass9")
    assert db_session.scalar(
        select(AuditEvent).where(AuditEvent.event_type == "LOGIN_FAILED")
    )


def test_registration_email_failure_is_audited_without_secrets(
    client, db_session, monkeypatch
):
    monkeypatch.setattr(
        auth_service,
        "send_verification_email",
        lambda *args, **kwargs: (_ for _ in ()).throw(EmailDeliveryError()),
    )
    response = client.post(
        "/auth/register",
        json={"email": "email.fail@example.com", "password": "CorrectPass9"},
    )
    assert response.status_code == 503
    event = db_session.scalar(
        select(AuditEvent).where(AuditEvent.event_type == "USER_CREATED")
    )
    assert event is not None
    events = db_session.scalars(select(AuditEvent)).all()
    assert any(item.event_type == "EMAIL_VERIFICATION_SEND_FAILED" for item in events)
    assert all("otp" not in str(item.new_values).lower() for item in events)


def test_otp_invalid_expired_blocked_and_cooldown(db_session):
    user = make_user(db_session, f"otp-{uuid4()}@example.com", verified=False)
    otp = create_email_verification_otp(user)
    with pytest.raises(OTPInvalidError):
        verify_email_otp(user, "000000" if otp != "000000" else "000001")
    with pytest.raises(OTPCooldownError):
        create_email_verification_otp(user)

    user.otp_expires_at = datetime.now(UTC) - timedelta(seconds=1)
    with pytest.raises(OTPExpiredError):
        verify_email_otp(user, otp)

    user.otp_hash = "invalid"
    user.otp_expires_at = datetime.now(UTC) + timedelta(minutes=1)
    from app.core.config import OTP_MAX_ATTEMPTS

    user.otp_attempts = OTP_MAX_ATTEMPTS - 1
    with pytest.raises(OTPBlockedError):
        verify_email_otp(user, "000000" if otp != "000000" else "000001")


def test_auth_me_and_admin_stats_role(client, db_session):
    student = make_user(db_session, f"http-student-{uuid4()}@example.com")
    response = client.get("/auth/me")
    assert response.status_code == 401
    token = create_access_token(student.id)
    assert (
        client.get("/auth/me", headers={"Authorization": f"Bearer {token}"}).status_code
        == 200
    )
    assert (
        client.get(
            "/admin/stats", headers={"Authorization": f"Bearer {token}"}
        ).status_code
        == 403
    )

    admin = make_user(
        db_session, f"http-admin-{uuid4()}@example.com", role=UserRole.ADMIN
    )
    admin_token = create_access_token(admin.id)
    stats = client.get(
        "/admin/stats", headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert stats.status_code == 200
    assert "users_count" in stats.json()


def test_model_info_uses_production_version(client, db_session):
    model = make_model(db_session, ModelStatus.PRODUCTION)
    response = client.get("/model/info")
    assert response.status_code == 200
    assert response.json()["id"] == str(model.id)


def test_model_status_transitions_and_audits(db_session):
    from app.schemas.model_version import ModelStatusUpdate
    from app.services.model_version_service import change_model_status

    admin = make_user(db_session, f"model-admin-{uuid4()}@example.com", UserRole.ADMIN)
    model = make_model(db_session)
    for status, event_type, timestamp in (
        (ModelStatus.VALIDATED, "MODEL_VALIDATED", "validated_at"),
        (ModelStatus.PRODUCTION, "MODEL_DEPLOYED", "deployed_at"),
        (ModelStatus.ARCHIVED, "MODEL_ARCHIVED", "archived_at"),
    ):
        model = change_model_status(
            db_session, model.id, ModelStatusUpdate(status=status), actor=admin
        )
        assert getattr(model, timestamp) is not None
        assert db_session.scalar(
            select(AuditEvent).where(
                AuditEvent.entity_id == model.id,
                AuditEvent.event_type == event_type,
            )
        )


def test_monitoring_admin_read_and_drift_audit(client, db_session):
    from app.schemas.monitoring_run import MonitoringRunCreate
    from app.services.monitoring_run_service import record_monitoring_run

    admin = make_user(
        db_session, f"monitor-admin-{uuid4()}@example.com", UserRole.ADMIN
    )
    student = make_user(db_session, f"monitor-student-{uuid4()}@example.com")
    model = make_model(db_session)
    now = datetime.now(UTC)
    payload = MonitoringRunCreate(
        model_version_id=model.id,
        environment=Environment.DEVELOPMENT,
        period_start=now - timedelta(hours=1),
        period_end=now,
        sample_count=3,
        data_drift_detected=True,
        prediction_drift_detected=False,
    )
    run = record_monitoring_run(db_session, payload)
    assert db_session.scalar(
        select(AuditEvent).where(
            AuditEvent.entity_id == run.id,
            AuditEvent.event_type == "DRIFT_DETECTED",
        )
    )
    admin_token = create_access_token(admin.id)
    student_token = create_access_token(student.id)
    assert (
        client.get(
            "/admin/monitoring", headers={"Authorization": f"Bearer {admin_token}"}
        ).status_code
        == 200
    )
    assert (
        client.get(
            "/admin/monitoring", headers={"Authorization": f"Bearer {student_token}"}
        ).status_code
        == 403
    )

