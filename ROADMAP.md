# Roadmap

## Goal

<<<<<<< HEAD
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
=======
Recommend university study paths from a student's baccalauréat transcript. Academic project, to be deployed with a working pipeline: ingestion, extraction, dataset, training, serving, logging and monitoring.

```text
transcript image -> OCR -> validation -> student review -> profile
  -> model -> recommendation -> feedback -> monitoring -> retraining
```

## Current state

| Part | `master` | Elsewhere |
| --- | --- | --- |
| OCR | Extraction, normalization, validation, CSV builder. Run by hand. | |
| Backend | FastAPI skeleton | `origin/develop`: auth with email OTP, profiles, fields, admin routes, audit events, trace ID, Alembic migrations, tests |
| Recommendation | None | `origin/develop`: tables, service functions and feedback route, but nothing creates a recommendation |
| Training | None | `origin/develop`: model version registry (MLflow and DVC columns), no training code |
| Frontend | Placeholder landing page (AuraAI) | |
| Deployment | Backend Dockerfile and Compose file | `origin/main`: dependency fix in `requirements.txt` |

## Phase 0: One working base

- [ ] Merge `origin/develop` and `origin/main` into one branch. Conflicts: `backend/app/main.py`, `backend/app/database.py`, `backend/requirements.txt`.
- [ ] Agree on a branch workflow (`master`, `main` and `develop` have diverged).
- [ ] Complete `backend/requirements.txt` (FastAPI, database driver, auth, dotenv, test tools) and save it as UTF-8.
- [ ] Fix the Dockerfile: `COPY ./app /app` breaks the `app.main` import. Copy to `/app/app`, and include migrations.
- [ ] Add PostgreSQL to `compose.yaml`; remove `--reload` from the production command.
- [ ] CI: lint, tests, frontend build, Docker image build.
- [ ] Write the README: setup, run, architecture.

## Phase 1: Data protection

Do this before collecting more transcripts.

- [ ] Transcript images, extracted JSON and CSV files with names and birth dates are committed to git. Check who can read the repository, get consent or remove them, and purge the history.
- [ ] Keep data outside git (DVC or object storage).
- [ ] Pseudonymize names and birth dates in the training data.
- [ ] Define consent, retention and deletion rules for uploads.

## Phase 2: Ingestion and extraction

- [ ] Merge `main.py` and `process_all.py` into one pipeline: OCR, extract, normalize, validate. Batch processing currently skips the last two.
- [ ] Remove hardcoded paths, file names and student ID.
- [ ] Use `subject_normalizer.py` (not imported anywhere), so one subject does not get two columns.
- [ ] Improve accuracy: name misreads, missing totals, noisy subject names.
- [ ] Build a labeled evaluation set and report accuracy per field.
- [ ] Add unit tests for the extractors and the validator.
- [ ] Pin `Ocr/requirements.txt`; rename `table_extactor.py`.
- [ ] Expose an upload endpoint that runs OCR as a background job.
- [ ] Let the student review and correct extracted values before saving.

## Phase 3: Dataset and labels

This is the main risk: 4 sample images, no usable training rows in `dataset.csv`, and no outcome labels.

- [ ] Build the catalog of study fields and their admission requirements.
- [ ] Define the label: admission, success, or expert advice.
- [ ] Collect more transcripts with consent; add synthetic data and state it in the report.
- [ ] Use a long format (one row per subject) or a fixed feature schema, with versioning.

## Phase 4: Recommendation and training

| Option | Trade-off |
| --- | --- |
| A. Rules on field requirements | Explainable, needs no data, but no learning |
| B. Supervised model (for example gradient boosting) | Measurable and trainable, but needs labeled data |
| C. Rules filter eligibility, then a model ranks | Works early and improves with data, but two parts to maintain |

Recommended: C, starting with the rules only.

- [ ] Rules baseline wired to `start_recommendation` and `complete_recommendation`.
- [ ] Reproducible training script with MLflow tracking and DVC data versions.
- [ ] Evaluation metrics (for example top-3 accuracy) compared with the baseline.
- [ ] Register and promote models through the existing model version routes.
- [ ] Show the reasons for each recommendation and check for bias across bac series.

## Phase 5: Frontend

- [ ] Replace the AuraAI landing page.
- [ ] Sign up, email verification, login.
- [ ] Upload, review, profile, recommendations, feedback.
- [ ] Admin pages: fields, models, monitoring.

## Phase 6: Deployment and monitoring

- [ ] Choose hosting for frontend, API, OCR worker and database (check OCR memory needs).
- [ ] Deploy from CI, with secrets outside the repository.
- [ ] Structured logs carrying the existing trace ID, without personal data.
- [ ] Metrics: latency, errors, OCR failure rate, feedback ratings.
- [ ] Data drift and model performance checks, feeding the monitoring run tables.
- [ ] Retraining trigger, rollback and database backups.

## Phase 7: Academic deliverables

- [ ] Architecture diagram and data model.
- [ ] OCR accuracy and model evaluation report.
- [ ] Limitations, ethics and data protection section.
- [ ] Demo script.

## Order

Phases 0 and 1 come first. Then 2 and 3 can run in parallel with 5. Phase 4 needs 3 (the rules baseline needs only the field catalog). Basic deployment and logging from Phase 6 should start right after Phase 0.
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
