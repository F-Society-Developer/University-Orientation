[Overview](../README.md) · [Architecture](ARCHITECTURE.md) · [Backend](BACKEND.md) · [API](API.md) · [Frontend](FRONTEND.md) · [ML](ML.md) · [Monitoring](MONITORING.md) · [Deployment](DEPLOYMENT.md) · [OCR](OCR.md)

# Monitoring

## Drift check

`POST /admin/monitoring/run` (admin, [API](API.md)) compares recent predictions of the production model with the training data, using the Population Stability Index. Above 0.2 means drift. It needs 50 predictions by default.

## Evidently reports

When `EVIDENTLY_URL` is set, each check also sends a report to the Evidently UI, project "Car Price", and stores its link in `report_uri`. If the UI is down, the check still succeeds.

- Docker Compose: http://localhost:8001
- Without Docker: `evidently ui --port 8001`

The UI has no login: keep it private. It needs persistent disk to keep reports.

## Limits

Monitoring does not change data or retrain. Run the check by hand, then decide about [retraining](ML.md).
