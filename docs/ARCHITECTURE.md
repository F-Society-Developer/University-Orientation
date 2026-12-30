[Overview](../README.md) · [Architecture](ARCHITECTURE.md) · [Backend](BACKEND.md) · [API](API.md) · [Frontend](FRONTEND.md) · [ML](ML.md) · [Monitoring](MONITORING.md) · [Deployment](DEPLOYMENT.md) · [OCR](OCR.md)

# Architecture

```mermaid
flowchart LR
  user[Browser] --> web[Next.js frontend]
  web -->|/api relay| api[FastAPI backend]
  api --> db[(PostgreSQL)]
  api --> model[model.joblib]
  api --> smtp[SMTP]
  api --> rate[Exchange rate service]
  api -->|drift report| ui[Evidently UI]
  data[cars.csv] --> train[train.py] --> model
  train -.local runs.-> mlflow[MLflow]
  data -.pipeline.-> dvc[DVC storage]
```

## Folders

| Folder | Content | Details |
|---|---|---|
| `frontend/` | Website | [Frontend](FRONTEND.md) |
| `backend/` | API, database, pipeline | [Backend](BACKEND.md) |
| `Car-Price-Prediction/` | Data, training, DVC, MLflow | [ML](ML.md) |
| `Ocr/` | Transcript extraction, separate from the car price app | [OCR](OCR.md) |
| `.github/workflows/` | CI | [Deployment](DEPLOYMENT.md) |

## Flow of an estimate

1. The browser sends the form to the frontend `/api` relay.
2. The relay adds the session (or guest) token and calls `POST /predictions`.
3. The backend completes missing technical values, runs the model and stores the prediction.
4. The user may give feedback: a rating or the real sale price.
5. An admin runs the [drift check](MONITORING.md) on recent predictions.
