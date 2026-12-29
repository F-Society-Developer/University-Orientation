from enum import StrEnum

from sqlalchemy import Enum as SQLEnum

from app.db.session import Base


def enum_values(enum_class):
    return [item.value for item in enum_class]


<<<<<<< HEAD
<<<<<<< HEAD
class UserRole(StrEnum):
=======
class UserRole(str, Enum):
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
class UserRole(StrEnum):
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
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


<<<<<<< HEAD
<<<<<<< HEAD
class PredictionStatus(StrEnum):
=======
class PredictionStatus(str, Enum):
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
class PredictionStatus(StrEnum):
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
    SUCCESS = "success"
    FAILED = "failed"


<<<<<<< HEAD
<<<<<<< HEAD
class PredictionSource(StrEnum):
=======
class PredictionSource(str, Enum):
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
class PredictionSource(StrEnum):
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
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