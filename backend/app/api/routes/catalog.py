from fastapi import APIRouter, HTTPException

from app.ml import car_model
from app.schemas.catalog import CarDetailsResponse, CarOptionsResponse

router = APIRouter(prefix="/catalog", tags=["Car Catalog"])


def _read(function, *args):
    try:
        return function(*args)
    except car_model.UnknownCarError:
        raise HTTPException(404, "Marque ou modèle inconnu.") from None
    except car_model.ModelUnavailableError as error:
        raise HTTPException(503, str(error)) from None


@router.get("/options", response_model=CarOptionsResponse)
def options():
    return _read(car_model.options)


@router.get("/brands", response_model=list[str])
def brands():
    return _read(car_model.brands)


@router.get("/brands/{brand}/models", response_model=list[str])
def models(brand: str):
    return _read(car_model.models_of, brand)


@router.get("/brands/{brand}/models/{model}", response_model=CarDetailsResponse)
def details(brand: str, model: str):
    return _read(car_model.car_details, brand, model)
