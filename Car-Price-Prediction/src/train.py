"""Compare plusieurs modèles, garde le meilleur et l'évalue sur le jeu de test."""
import json
import os
import pickle

import joblib
import mlflow
import mlflow.sklearn
import numpy as np
from environment import load_local_env
from prepare import CATEGORICAL, FEATURES, NUMERIC, ROOT, TARGET, load_clean
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import KFold, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

SEED = 42


def build(regressor):
    prep = ColumnTransformer([
        ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), NUMERIC),
        ("cat", OneHotEncoder(handle_unknown="infrequent_if_exist", min_frequency=5), CATEGORICAL),
    ])
    # On apprend log(prix) : les prix sont très étalés.
    return TransformedTargetRegressor(
        make_pipeline(prep, regressor), func=np.log1p, inverse_func=np.expm1
    )


MODELS = {
    "Référence (prix médian)": build(DummyRegressor(strategy="median")),
    "Régression linéaire (Ridge)": build(Ridge()),
    "Random Forest": build(RandomForestRegressor(
        n_estimators=300, min_samples_leaf=2, max_features=0.4, random_state=SEED, n_jobs=-1)),
}


def main():
    load_local_env(ROOT / ".env")
    df = load_clean()
    X, y = df[FEATURES], df[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=SEED)
    print(f"{len(df)} annonces : {len(X_train)} entraînement, {len(X_test)} test")

    # Le choix du modèle se fait par validation croisée, sans toucher au test.
    cv = KFold(5, shuffle=True, random_state=SEED)
    cv_mae = {
        name: -cross_val_score(m, X_train, y_train, cv=cv, scoring="neg_mean_absolute_error").mean()
        for name, m in MODELS.items()
    }
    best = min(cv_mae, key=cv_mae.get)

    results = []
    fitted_models = {}
    for name, model in MODELS.items():
        pred = model.fit(X_train, y_train).predict(X_test)
        fitted_models[name] = model
        results.append({
            "modele": name,
            "mae_validation": round(cv_mae[name]),
            "mae_test": round(mean_absolute_error(y_test, pred)),
            "r2_test": round(r2_score(y_test, pred), 3),
            "erreur_mediane_pct": round(float(np.median(abs(pred - y_test) / y_test)) * 100, 1),
        })
        print(results[-1])

    imp = permutation_importance(MODELS[best], X_test, y_test, n_repeats=5,
                                 random_state=SEED, scoring="neg_mean_absolute_error")
    importance = dict(sorted(zip(FEATURES, imp.importances_mean.round().tolist()),
                             key=lambda kv: -kv[1]))
    print("Meilleur :", best, "\nImportance :", importance)

    model_path = ROOT / "models" / "model.joblib"
    metrics_path = ROOT / "models" / "metrics.json"
    joblib.dump(fitted_models[best], model_path, compress=3)
    with open(ROOT / "models" / "model.pkl", "wb") as file:
        pickle.dump(MODELS[best], file)
    metrics = {
        "meilleur": best, "nb_annonces": len(df), "resultats": results, "importance": importance,
    }
    metrics_path.write_text(json.dumps(metrics, ensure_ascii=False, indent=2), encoding="utf-8")

    # An MLflow run compares the candidates and stores the selected sklearn pipeline.
    default_tracking_uri = f"sqlite:///{(ROOT / 'mlflow.db').resolve().as_posix()}"
    tracking_uri = os.getenv("MLFLOW_TRACKING_URI", default_tracking_uri)
    mlflow.set_tracking_uri(tracking_uri)
    mlflow.set_experiment(os.getenv("MLFLOW_EXPERIMENT_NAME", "car-price-prediction"))
    with mlflow.start_run(run_name="car-price-model-selection") as run:
        mlflow.log_params({
            "seed": SEED,
            "train_size": len(X_train),
            "test_size": len(X_test),
            "cv_folds": 5,
            "best_model": best,
            "selected_n_estimators": 300 if best == "Random Forest" else "not_applicable",
            "selected_min_samples_leaf": 2 if best == "Random Forest" else "not_applicable",
            "selected_max_features": 0.4 if best == "Random Forest" else "not_applicable",
        })
        metric_prefixes = {
            "Référence (prix médian)": "baseline",
            "Régression linéaire (Ridge)": "ridge",
            "Random Forest": "random_forest",
        }
        for result in results:
            key = metric_prefixes[result["modele"]]
            for metric_name in ("mae_validation", "mae_test", "r2_test", "erreur_mediane_pct"):
                mlflow.log_metric(f"{key}_{metric_name}", result[metric_name])
        mlflow.log_metric("dataset_rows", len(df))
        mlflow.log_artifact(str(metrics_path))
        mlflow.log_artifact(str(model_path))
        example = X_train.head(5).copy()
        for column in NUMERIC:
            example[column] = example[column].astype("float64")
        signature = mlflow.models.infer_signature(
            example,
            fitted_models[best].predict(example),
        )
        mlflow.sklearn.log_model(
            fitted_models[best],
            name="selected_model",
            signature=signature,
            input_example=example,
            skops_trusted_types=["numpy.dtype", "sklearn.tree._tree.Tree"],
        )
        mlflow.set_tag("selected_model", best)
        print(f"MLflow run : {run.info.run_id} ({tracking_uri})")


if __name__ == "__main__":
    main()
