from pydantic import BaseModel

from app.schemas.model_version import ModelVersionResponse
from app.schemas.monitoring_run import MonitoringRunResponse


class PredictionStats(BaseModel):
    total: int
    success: int
    failed: int
    average_latency_ms: float | None
    average_rating: float | None
    mean_absolute_error_pct: float | None


class AdminStatsResponse(BaseModel):
    users_count: int
    predictions: PredictionStats
    production_model: ModelVersionResponse | None
    latest_monitoring_run: MonitoringRunResponse | None
