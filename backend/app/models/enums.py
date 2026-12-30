from enum import StrEnum

from sqlalchemy import Enum as SQLEnum

from app.db.session import Base


def enum_values(enum_class):
    return [item.value for item in enum_class]


class UserRole(StrEnum):
    USER = "user"
    ADMIN = "admin"


class ModelStatus(StrEnum):
    CANDIDATE = "candidate"
    VALIDATED = "validated"
    PRODUCTION = "production"
    REJECTED = "rejected"
    ARCHIVED = "archived"


class TrainingType(StrEnum):
    INITIAL = "initial"
    MANUAL_RETRAINING = "manual_retraining"
    DRIFT_RETRAINING = "drift_retraining"


class Environment(StrEnum):
    DEVELOPMENT = "development"
    STAGING = "staging"
    PRODUCTION = "production"


class PredictionStatus(StrEnum):
    SUCCESS = "success"
    FAILED = "failed"


class PredictionSource(StrEnum):
    WEB = "web"
    API = "api"
    BATCH = "batch"


user_role_enum = SQLEnum(
    UserRole,
    name="user_role_enum",
    metadata=Base.metadata,
    values_callable=enum_values,
)

model_status_enum = SQLEnum(
    ModelStatus,
    name="model_status_enum",
    metadata=Base.metadata,
    values_callable=enum_values,
)

training_type_enum = SQLEnum(
    TrainingType,
    name="training_type_enum",
    metadata=Base.metadata,
    values_callable=enum_values,
)

environment_enum = SQLEnum(
    Environment,
    name="environment_enum",
    metadata=Base.metadata,
    values_callable=enum_values,
)

prediction_status_enum = SQLEnum(
    PredictionStatus,
    name="prediction_status_enum",
    metadata=Base.metadata,
    values_callable=enum_values,
)

prediction_source_enum = SQLEnum(
    PredictionSource,
    name="prediction_source_enum",
    metadata=Base.metadata,
    values_callable=enum_values,
)