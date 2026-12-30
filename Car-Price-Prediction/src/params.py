"""Réglages de l'entraînement, suivis par DVC : les changer relance l'étape « train »."""

SEED = 42
TEST_SIZE = 0.2
CV_FOLDS = 5
RANDOM_FOREST = {"n_estimators": 300, "min_samples_leaf": 2, "max_features": 0.4}
