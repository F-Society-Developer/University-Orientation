from pydantic import BaseModel


class CarDetailsResponse(BaseModel):
    brand: str
    model: str
    listings: int
    typical: dict[str, float]
    fuels: list[str]
    transmissions: list[str]


class CarOptionsResponse(BaseModel):
    fuel: list[str]
    seller_type: list[str]
    transmission: list[str]
    owner: list[str]
    year_min: int
    year_max: int
