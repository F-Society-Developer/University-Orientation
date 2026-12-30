# Built from the repository root (see compose.yaml), after `dvc pull`:
#   docker build -f backend/Dockerfile .
FROM python:3.14.7-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    CAR_PROJECT_DIR=/car-model

WORKDIR /app

COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY Car-Price-Prediction/src /car-model/src
COPY Car-Price-Prediction/data/cars.csv /car-model/data/cars.csv
# The model versioned by DVC is served as is, not retrained here.
COPY Car-Price-Prediction/models/model.joblib Car-Price-Prediction/models/metrics.json /car-model/models/

COPY backend/app ./app
COPY backend/migrations ./migrations
COPY backend/alembic.ini ./

# The app user may retrain (python -m app.ml.pipeline) and write logs.
RUN useradd --system --uid 10001 appuser \
    && mkdir logs workspace \
    && chown -R appuser logs workspace /car-model/models
USER appuser

EXPOSE 8000
CMD ["sh", "-c", "alembic upgrade head && python -m app.ml.pipeline --register-only && uvicorn app.main:app --host 0.0.0.0 --port 8000"]
