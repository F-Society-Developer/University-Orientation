[Overview](../README.md) · [Architecture](ARCHITECTURE.md) · [Backend](BACKEND.md) · [API](API.md) · [Frontend](FRONTEND.md) · [ML](ML.md) · [Monitoring](MONITORING.md) · [Deployment](DEPLOYMENT.md) · [OCR](OCR.md)

# Monitoring

## Drift check

`POST /admin/monitoring/run` (admin, [API](API.md)) compares recent predictions (from any model version, priced again with the production model) with the training data, using the Population Stability Index. Above 0.2 means drift. It needs 50 predictions by default.

## Evidently reports

When `EVIDENTLY_URL` is set, each check also sends a report to the Evidently UI, project "Car Price", and stores its link in `report_uri`. If the UI is down, the check still succeeds.

- Docker Compose: http://localhost:8001
- Without Docker: `evidently ui --port 8001`

The UI has no login: keep it private. It needs persistent disk to keep reports.

## Limits

Monitoring does not change data or retrain by itself.

## Scheduled checks

`.github/workflows/monitoring.yml` calls `/health` every 30 minutes and runs the drift check daily. It fails, and GitHub notifies, when the API is down or drift is detected. It needs the repository variable `BACKEND_URL`, the secrets `MONITOR_EMAIL` and `MONITOR_PASSWORD`, and the file must be on the default branch. This does not measure CPU or memory.

## Automation

| Workflow | When | Does |
|---|---|---|
| `training.yml` | Data or training code pushed to `develop` | `dvc repro`, quality check, `dvc push`, commit, start CI |
| `feedback.yml` | Mondays, or by hand | Adds reported prices, retrains, opens a pull request to approve |

Both need a storage key with write access and must be on the default branch. CI may fail on the first push of new data, until `Training` commits the new `dvc.lock`.

## Feedback loop by hand

From `backend/`, against the production database:

```bash
python -m app.ml.export_feedback feedback.csv
```

Review the rows, append them to `cars.csv`, then follow the [data update steps](../Car-Price-Prediction/README.md). The push retrains nothing by itself: run `dvc repro` first. CI then rejects a model worse than production.
