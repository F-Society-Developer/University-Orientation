[Overview](../README.md) · [Architecture](ARCHITECTURE.md) · [Backend](BACKEND.md) · [API](API.md) · [Frontend](FRONTEND.md) · [ML](ML.md) · [Monitoring](MONITORING.md) · [Deployment](DEPLOYMENT.md) · [OCR](OCR.md)

# Machine learning

Full description, results and limits: [Car-Price-Prediction/README.md](../Car-Price-Prediction/README.md).

| Topic | Summary |
|---|---|
| Data | CarDekho listings, Indian market up to 2020, `data/cars.csv`, versioned by DVC |
| Model | Best of baseline, Ridge and Random Forest; prices in INR |
| DVC | `dvc.yaml` pipeline; files stored in the `partage` remote (private Supabase Storage bucket). CI pulls data and model; the Docker image serves that model |
| MLflow | Optional log of training runs, local unless `MLFLOW_TRACKING_URI` is set. Not installed in CI or Docker |
| Extras | Streamlit app (`app.py`), standalone API (`api/`), Hugging Face publishing |

## Backend pipeline

From `backend/`, with the database running:

```bash
python -m app.ml.pipeline
```

It checks the data, trains, rejects a model that is not better than the baseline or more than 10 % worse than production, and registers it. `--register-only` registers the existing file. Restart the API afterwards.

See also [Monitoring](MONITORING.md) and [Deployment](DEPLOYMENT.md).
