# Prix d'une voiture d'occasion

Estimer le prix de vente d'une voiture d'occasion à partir de ses caractéristiques (régression supervisée).

## Lancer le projet

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python src/train.py        # moins d'une minute environ
.venv/bin/python -m streamlit run app.py
```

## Suivi MLflow et publication Hugging Face

`src/train.py` compare les trois candidats, enregistre leurs métriques, puis
stocke le pipeline sélectionné dans MLflow. Par défaut, les métadonnées de
tracking sont dans `mlflow.db` et les artefacts sont dans `mlruns/`; les deux
sont ignorés par Git. Pour consulter l'interface :

```bash
.venv/bin/python -m mlflow ui --backend-store-uri sqlite:///./mlflow.db
```

Le tracking peut pointer vers un serveur MLflow avec `MLFLOW_TRACKING_URI`.
`MLFLOW_EXPERIMENT_NAME` permet de choisir l'expérience.

Pour publier le pipeline existant, copier `.env.example` vers `.env`, remplir
`HF_REPO_ID` et `HF_TOKEN` avec un token Hugging Face ayant le droit d'écriture
(ne pas le committer). La publication est privée par
défaut; `HF_PRIVATE=false` rend le dépôt public. Depuis la racine de ce projet :

```bash
.venv/bin/python src/publish_hf.py
```

Le script publie `model.joblib`, `metrics.json` et la Model Card, puis
télécharge le commit publié et vérifie que le modèle peut être rechargé.
Chaque publication crée un commit consultable dans l'historique du dépôt Hub.

## API FastAPI

L'API autonome charge le modèle depuis le dépôt Hub privé au démarrage. Le
token `HF_TOKEN` doit être présent dans `.env` ou dans l'environnement du
processus. Pour utiliser l'artefact local pendant le développement, définir
`MODEL_PATH=models/model.joblib`.

```powershell
..\.venv\Scripts\python.exe -m uvicorn api.main:app --reload
```

L'API écoute sur `http://127.0.0.1:8000`; Swagger est disponible sur
`http://127.0.0.1:8000/docs`. Les tests d'endpoints utilisent le modèle
entraîné localement :

```powershell
..\.venv\Scripts\python.exe -m unittest discover -s api\tests -v
```

`POST /predict` accepte `year`, `km_driven`, `mileage`, `engine`, `max_power`,
`seats`, `brand`, `model`, `fuel`, `seller_type`, `transmission` et `owner`.
Les champs techniques continus sont facultatifs car le pipeline applique
l'imputation médiane apprise à l'entraînement. Le prix retourné est en INR.

## Notebooks

- `notebooks/01_prepare.ipynb` : nettoyage, graphiques, corrélations, probabilités et tests statistiques
- `notebooks/02_train.ipynb` : comparaison des modèles, analyse des erreurs, intervalle de prix

Dans VS Code, choisir le noyau `.venv`, puis « Run All », dans cet ordre. Ou en ligne de commande :

```bash
.venv/bin/python -m nbconvert --to notebook --execute --inplace notebooks/01_prepare.ipynb notebooks/02_train.ipynb
```

`02_train.ipynb` fait le même entraînement que `src/train.py` et enregistre le même modèle : un seul des deux suffit.

## Données

« Vehicle dataset » (CarDekho), fichier `Car details v3.csv` :
https://www.kaggle.com/datasets/nehalbirla/vehicle-dataset-from-cardekho

8 128 annonces indiennes, 6 925 après suppression des doublons.

| | Colonnes |
|---|---|
| **Input** | année, kilométrage, consommation (km/l), cylindrée, puissance, places, marque, modèle, carburant, vendeur, boîte de vitesses, propriétaires |
| **Output** | `selling_price`, le prix en roupies indiennes |

## Méthode

1. Nettoyage : doublons supprimés, unités retirées (`74 bhp` devient `74`), marque et modèle extraits du nom.
2. Préparation : valeurs manquantes remplacées par la médiane, catégories encodées en one-hot.
3. Le modèle apprend le logarithme du prix, car les prix sont très étalés.
4. 80 % entraînement, 20 % test. Le modèle est choisi par validation croisée (5 parties) sur l'entraînement.

## Résultats sur le test (1 385 annonces)

| Modèle | Erreur moyenne (roupies) | R² | Erreur médiane |
|---|---|---|---|
| Référence (prix médian) | 268 721 | -0,043 | 42,1 % |
| Régression linéaire (Ridge) | 74 766 | 0,897 | 12,0 % |
| **Random Forest** | **70 002** | **0,905** | **11,4 %** |

Les colonnes les plus utiles sont l'année, la puissance, puis la cylindrée.

## Limites

- Marché indien, annonces jusqu'en 2020 : les prix ne sont pas valables tels quels à Madagascar. Convertir en ariary ne corrige pas cet écart.
- Ce sont des prix d'annonce, pas forcément les prix de vente finaux.
- L'état de la voiture (accidents, entretien) n'est pas dans les données.
- Les modèles rares et les voitures de luxe ont peu d'exemples, donc des estimations moins sûres.
- Le Random Forest ne dépasse la régression linéaire que de peu.

## Fichiers

- `src/prepare.py` : nettoyage
- `src/train.py` : entraînement et évaluation
- `app.py` : application Streamlit
- `models/model.joblib` : modèle entraîné, utilisé par l'application
- `models/model.pkl` : le même modèle au format pickle
- `models/metrics.json` : résultats
