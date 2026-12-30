[Overview](../README.md) · [Architecture](ARCHITECTURE.md) · [Backend](BACKEND.md) · [API](API.md) · [Frontend](FRONTEND.md) · [ML](ML.md) · [Monitoring](MONITORING.md) · [Deployment](DEPLOYMENT.md) · [OCR](OCR.md)

# Backend

FastAPI, SQLAlchemy, Alembic, PostgreSQL, Python 3.14. Endpoints: [API](API.md).

## Layout (`backend/app/`)

| Folder | Role |
|---|---|
| `api/routes/` | HTTP endpoints |
| `services/` | Business logic |
| `repositories/` | Database queries |
| `models/` | SQLAlchemy tables |
| `schemas/` | Request and response models |
| `ml/` | Model loading and [pipeline](ML.md) |
| `core/` | Configuration, audit events, trace ID |

## Data model

| Table | Content |
|---|---|
| `users` | Accounts, role (`user`, `admin`), e-mail verification |
| `model_versions` | Model registry and status |
| `predictions` | Inputs, price, latency, feedback |
| `monitoring_runs` | Drift results and report address |
| `audit_events` | Who did what, with trace ID |

## Run

First get the data and model with `dvc pull -r partage` ([ML](ML.md)).

With Docker, from `backend/`: `docker compose up --build`. See [README.Docker.md](../backend/README.Docker.md).

Without Docker, with PostgreSQL running and `backend/.env` filled from `.env.example`:

```bash
pip install -r requirements-dev.txt
alembic upgrade head
python -m app.ml.pipeline --register-only
uvicorn app.main:app --reload
```

## Configuration

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL`, `JWT_SECRET_KEY`, `OTP_SECRET_KEY` | yes | Database and secrets |
| `SMTP_USERNAME`, `SMTP_APP_PASSWORD`, `SMTP_FROM_EMAIL` | yes | Verification e-mails |
| `JWT_ALGORITHM`, `JWT_ACCESS_TOKEN_MINUTES` | no | Tokens (`HS256`, 60) |
| `OTP_TTL_MINUTES`, `OTP_MAX_ATTEMPTS`, `OTP_RESEND_COOLDOWN_SECONDS` | no | Codes |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM_NAME` | no | Mail server |
| `CAR_PROJECT_DIR` | no | Location of the ML project |
| `INR_TO_MGA_RATE` | no | Fallback exchange rate |
| `EVIDENTLY_URL`, `EVIDENTLY_PUBLIC_URL` | no | [Drift reports](MONITORING.md) |
| `AUTH_DISABLED` | no | Local testing only: everyone is admin |

## First admin

Register an account, then:

```sql
UPDATE users SET role = 'admin', email_verified_at = now() WHERE email = 'you@example.com';
```

## Tests

From `backend/`: `ruff check .` and `pytest -q`. Database tests need PostgreSQL.
