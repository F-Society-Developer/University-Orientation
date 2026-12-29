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

## Before any public deployment

- [ ] Turn `AUTH_DISABLED` off. While it is on, anyone can use the admin endpoints.
- [ ] Decide how visitors without an account get estimates (for example guest access limited to predictions).
- [ ] Data protection: `Ocr/data` holds transcripts, names and birth dates in git. It is kept for now; check who can read the repository.

## Deployment (later, still in development)

- [ ] Choose hosting for the frontend, API and database.
- [ ] Production command without `--reload`, secrets outside the repository.
- [ ] Ship the model file with the image or load it from storage.
- [ ] Deploy from CI, with database backups.

## Data and model

- [ ] Find price data for the Malagasy market. The current data is Indian listings up to 2020, so the MGA price is only a currency conversion.
- [ ] Version the data and experiments (DVC, MLflow; the registry already has the columns).
- [ ] Add price ranges computed by the model instead of fixed margins in the frontend.

## Monitoring

- [ ] Run the drift check on a schedule.
- [ ] Alert when drift is detected and decide when to retrain.
- [ ] Reload the model in the API without a restart.

## Academic deliverables

- [ ] Root README: setup, run, architecture.
- [ ] Architecture diagram and data model.
- [ ] Model evaluation report, limitations and ethics.
- [ ] Demo script.
