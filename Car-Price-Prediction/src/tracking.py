"""Suivi des entraînements dans MLflow. Facultatif : la CI et l'image Docker ne l'installent pas."""
import os

from params import CV_FOLDS, RANDOM_FOREST, SEED, TEST_SIZE
from prepare import NUMERIC, ROOT

PREFIXES = {
    "Référence (prix médian)": "baseline",
    "Régression linéaire (Ridge)": "ridge",
    "Random Forest": "random_forest",
}


def log_run(model, metrics, X_train):
    """Enregistre les réglages, les scores de chaque candidat et le modèle retenu."""
    try:
        import mlflow
        import mlflow.sklearn
    except ImportError:
        print("MLflow n'est pas installé : entraînement non suivi")
        return

    server = os.getenv("MLFLOW_TRACKING_URI")
    experiment = os.getenv("MLFLOW_EXPERIMENT_NAME") or "car-price-prediction"
    mlflow.set_tracking_uri(server or f"sqlite:///{(ROOT / 'mlflow.db').as_posix()}")
    if not server and mlflow.get_experiment_by_name(experiment) is None:
        # Sinon MLflow crée mlruns/ dans le dossier d'où la commande est lancée.
        mlflow.create_experiment(experiment, artifact_location=str(ROOT / "mlruns"))
    mlflow.set_experiment(experiment)
    with mlflow.start_run(run_name="car-price-model-selection") as run:
        mlflow.log_params({
            "seed": SEED,
            "test_size": TEST_SIZE,
            "cv_folds": CV_FOLDS,
            "best_model": metrics["meilleur"],
            **{f"random_forest_{name}": value for name, value in RANDOM_FOREST.items()},
        })
        for result in metrics["resultats"]:
            prefix = PREFIXES[result["modele"]]
            mlflow.log_metrics({f"{prefix}_{k}": v for k, v in result.items() if k != "modele"})
        mlflow.log_metric("dataset_rows", metrics["nb_annonces"])
        mlflow.log_artifact(str(ROOT / "models" / "metrics.json"))

        example = X_train.head(5).astype({column: "float64" for column in NUMERIC})
        mlflow.sklearn.log_model(
            model,
            name="selected_model",
            signature=mlflow.models.infer_signature(example, model.predict(example)),
            input_example=example,
            skops_trusted_types=["numpy.dtype", "sklearn.tree._tree.Tree"],
        )
        print(f"MLflow : entraînement {run.info.run_id} enregistré")
