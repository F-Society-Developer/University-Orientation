"""Compare plusieurs modèles, garde le meilleur et l'évalue sur le jeu de test."""
import json
import pickle

import joblib
import numpy as np
from environment import load_local_env
from params import CV_FOLDS, RANDOM_FOREST, SEED, TEST_SIZE
from prepare import CATEGORICAL, FEATURES, NUMERIC, ROOT, TARGET, load_clean
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import KFold, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from tracking import log_run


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
        **RANDOM_FOREST, random_state=SEED, n_jobs=-1)),
}


def main():
    load_local_env(ROOT / ".env")
    df = load_clean()
    X, y = df[FEATURES], df[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=TEST_SIZE, random_state=SEED)
    print(f"{len(df)} annonces : {len(X_train)} entraînement, {len(X_test)} test")

    # Le choix du modèle se fait par validation croisée, sans toucher au test.
    cv = KFold(CV_FOLDS, shuffle=True, random_state=SEED)
    cv_mae = {
        name: -cross_val_score(m, X_train, y_train, cv=cv, scoring="neg_mean_absolute_error").mean()
        for name, m in MODELS.items()
    }
    best = min(cv_mae, key=cv_mae.get)

    results = []
    for name, model in MODELS.items():
        pred = model.fit(X_train, y_train).predict(X_test)
        results.append({
            "modele": name,
            "mae_validation": round(cv_mae[name]),
            "mae_test": round(mean_absolute_error(y_test, pred)),
            "rmse_test": round(root_mean_squared_error(y_test, pred)),
            "r2_test": round(r2_score(y_test, pred), 3),
            "erreur_mediane_pct": round(float(np.median(abs(pred - y_test) / y_test)) * 100, 1),
        })
        print(results[-1])

    imp = permutation_importance(MODELS[best], X_test, y_test, n_repeats=5,
                                 random_state=SEED, scoring="neg_mean_absolute_error")
    importance = dict(sorted(zip(FEATURES, imp.importances_mean.round().tolist()),
                             key=lambda kv: -kv[1]))
    print("Meilleur :", best, "\nImportance :", importance)

    joblib.dump(MODELS[best], ROOT / "models" / "model.joblib", compress=3)
    with open(ROOT / "models" / "model.pkl", "wb") as file:
        pickle.dump(MODELS[best], file)
    metrics = {
        "meilleur": best, "nb_annonces": len(df), "resultats": results, "importance": importance,
        # Le meilleur à part : « dvc metrics » ne lit pas les listes.
        "test": {k: v for r in results if r["modele"] == best for k, v in r.items() if k != "modele"},
    }
    (ROOT / "models" / "metrics.json").write_text(
        json.dumps(metrics, ensure_ascii=False, indent=2), encoding="utf-8", newline="\n")
    log_run(MODELS[best], metrics, X_train)


if __name__ == "__main__":
    main()
