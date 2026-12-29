from enum import Enum

from sqlalchemy import Enum as SQLEnum

from app.db.session import Base


def enum_values(enum_class):
    return [item.value for item in enum_class]


class UserRole(str, Enum):
    STUDENT = "student"
    MASTER = "Master"
    ADMIN = "admin"


class ModelStatus(str, Enum):
    CANDIDATE = "candidate"
    VALIDATED = "validated"
    PRODUCTION = "production"
    REJECTED = "rejected"
    ARCHIVED = "archived"


class TrainingType(str, Enum):
    INITIAL = "initial"
    MANUAL_RETRAINING = "manual_retraining"
    DRIFT_RETRAINING = "drift_retraining"


class Environment(str, Enum):
    DEVELOPMENT = "development"
    STAGING = "staging"
    PRODUCTION = "production"


class PredictionStatus(str, Enum):
    SUCCESS = "success"
    FAILED = "failed"


class PredictionSource(str, Enum):
    WEB = "web"
    API = "api"
    BATCH = "batch"


class RecommendationStatus(str, Enum):
    PENDING = "pending"
    SUCCESS = "success"
    FAILED = "failed"


class RecommendationSource(str, Enum):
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

recommendation_status_enum = SQLEnum(
    RecommendationStatus,
    name="recommendation_status_enum",
    metadata=Base.metadata,
    values_callable=enum_values,
)

recommendation_source_enum = SQLEnum(
    RecommendationSource,
    name="recommendation_source_enum",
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