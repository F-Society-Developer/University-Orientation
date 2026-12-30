# Roadmap

## Goal

Estimate the price of a used car. Academic project, to be deployed with a working pipeline: ingestion, training, serving, logging and monitoring.

```text
listings CSV -> cleaning -> training -> quality gate -> model registry
  -> API -> estimate form -> feedback -> monitoring -> retraining
```

## Done

- [x] Price model, compared against a median baseline and a linear model.
- [x] Backend: catalog, predictions with history and feedback, model registry, audit events, trace ID, account management.
- [x] Prices in INR with an MGA reference.
- [x] Estimate page and landing page.
- [x] One-command pipeline (`python -m app.ml.pipeline`) with a quality gate and logs.
- [x] Drift check on recent predictions (`POST /admin/monitoring/run`).
- [x] CI: backend lint and tests, frontend lint and build, backend image build.
- [x] Development Compose file with PostgreSQL.
- [x] Data and model versioned with DVC, training runs logged with MLflow.
- [x] Drift reports in the Evidently UI, scheduled drift and uptime checks.
- [x] Export of reported sale prices for retraining.
- [x] Model quality check in CI.
- [x] Root README and [documentation](docs/ARCHITECTURE.md).

## Before any public deployment

- [ ] Turn `AUTH_DISABLED` off. While it is on, anyone can use the admin endpoints.
- [ ] Decide how visitors without an account get estimates (for example guest access limited to predictions).
- [ ] Data protection: transcripts, names and birth dates from the removed OCR data are still in the git history; check who can read the repository.

## Deployment (later, still in development)

- [x] Backend hosted, image published by CI with the model inside.
- [ ] Redeploy from CI, and database backups.

## Data and model

- [ ] Find price data for the Malagasy market. The current data is Indian listings up to 2020, so the MGA price is only a currency conversion.
- [ ] Shared MLflow server, so CI trainings are recorded.
- [ ] Add price ranges computed by the model instead of fixed margins in the frontend.

## Monitoring

- [ ] Enable the schedule on the default branch and set its secrets.
- [ ] Infrastructure metrics (CPU, memory).
- [ ] Reload the model in the API without a restart.

## Academic deliverables

- [ ] Model evaluation report, limitations and ethics.
- [ ] Demo script.
