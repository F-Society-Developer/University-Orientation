"""REST API for used-car price prediction."""
from contextlib import asynccontextmanager
import math

import pandas as pd
from fastapi import FastAPI, HTTPException, Request

from api.model_loader import load_model
from api.schemas import (
    HealthResponse,
    ModelInfoResponse,
    PredictionRequest,
    PredictionResponse,
)


def create_app(model_loader=load_model) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        model, metadata = model_loader()
        app.state.model = model
        app.state.model_metadata = metadata
        yield

    app = FastAPI(
        title="Car Price Prediction API",
        description="Used-car listing price estimates from the trained scikit-learn pipeline.",
        version="1.0.0",
        lifespan=lifespan,
    )

    @app.get("/")
    def root():
        return {
            "name": "Car Price Prediction API",
            "status": "ready",
            "docs": "/docs",
            "model_info": "/model-info",
        }

    @app.get("/health", response_model=HealthResponse)
    def health(request: Request):
        model_loaded = getattr(request.app.state, "model", None) is not None
        if not model_loaded:
            raise HTTPException(status_code=503, detail="Le modèle n'est pas chargé.")
        return {"status": "ok", "model_loaded": True}

    @app.post("/predict", response_model=PredictionResponse)
    def predict(data: PredictionRequest, request: Request):
        model = getattr(request.app.state, "model", None)
        metadata = getattr(request.app.state, "model_metadata", None)
        if model is None or metadata is None:
            raise HTTPException(status_code=503, detail="Le modèle n'est pas chargé.")

        try:
            frame = pd.DataFrame([data.model_dump()])
            price = float(model.predict(frame)[0])
        except Exception as exc:
            raise HTTPException(
                status_code=500,
                detail="La prédiction a échoué avec les entrées fournies.",
            ) from exc

        if not math.isfinite(price) or price <= 0:
            raise HTTPException(status_code=500, detail="Le modèle a renvoyé un prix invalide.")

        return {
            "estimated_price_inr": price,
            "currency": "INR",
            "model_repository": metadata["repository"],
            "model_revision": metadata["revision"],
        }

    @app.get("/model-info", response_model=ModelInfoResponse)
    def model_info(request: Request):
        metadata = getattr(request.app.state, "model_metadata", None)
        if metadata is None:
            raise HTTPException(status_code=503, detail="Le modèle n'est pas chargé.")
        return metadata

    return app


app = create_app()
