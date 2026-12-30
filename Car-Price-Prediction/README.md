# Prix d'une voiture d'occasion

Estimer le prix de vente d'une voiture d'occasion à partir de ses caractéristiques (régression supervisée).

## Lancer le projet

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python src/train.py        # moins d'une minute environ
.venv/bin/python -m streamlit run app.py
```

## Notebooks

- `notebooks/01_prepare.ipynb` : nettoyage, graphiques, corrélations, probabilités et tests statistiques
- `notebooks/02_train.ipynb` : comparaison des modèles, analyse des erreurs, intervalle de prix

Dans VS Code, choisir le noyau `.venv`, puis « Run All », dans cet ordre. Ou en ligne de commande :

```bash
.venv/bin/python -m nbconvert --to notebook --execute --inplace notebooks/01_prepare.ipynb notebooks/02_train.ipynb
```

`02_train.ipynb` fait le même entraînement que `src/train.py` et enregistre le même modèle : un seul des deux suffit.

## Données et modèle avec DVC

DVC range les fichiers trop gros pour Git (modèle, données nettoyées) et rejoue seulement les étapes qui ont changé :
`cars.csv` → `prepare` → `cars_clean.csv` → `train` → modèle et `metrics.json`. Le pipeline est décrit dans `dvc.yaml`.

```bash
.venv/bin/python -m pip install -r requirements.txt -r requirements-dvc.txt
source .venv/bin/activate      # les étapes utilisent ce Python

dvc repro                      # relance ce qui a changé
dvc metrics diff               # compare avec le dernier commit
dvc params diff                # réglages modifiés dans src/params.py
```

Après un entraînement satisfaisant, commiter `dvc.lock` et `models/metrics.json`, puis envoyer les fichiers avec `dvc push -r partage`.
Pour retrouver le modèle d'un ancien commit : `git checkout <commit>`, puis `dvc checkout` (ou `dvc pull`).

Le stockage partagé `partage` est un bucket privé Hugging Face, déclaré dans `.dvc/config`.
Chacun utilise ses propres clés S3 (sur huggingface.co : Settings, Access Tokens, menu du token, « Generate S3 credentials »),
enregistrées avec `--local` pour rester hors de Git :

```bash
dvc remote modify --local partage access_key_id <clé HFAK...>
dvc remote modify --local partage secret_access_key <secret>
dvc pull -r partage            # récupère les données et le modèle
```

Pour utiliser un dossier de sa machine à la place :

```bash
dvc remote add --local -d stockage /chemin/vers/un/dossier
```

Le chemin ne doit pas contenir d'accent : sinon DVC s'arrête sur `'ascii' codec can't encode character`.
Dans ce cas, passer par un lien symbolique sans accent :

```bash
ln -s /chemin/accentué/dossier ~/dvc-stockage
dvc remote add --local -d stockage ~/dvc-stockage
```

`cars.csv` est versionné par DVC : Git ne garde que `data/cars.csv.dvc`. La CI récupère les données et le modèle avec
`dvc pull`, et l'image Docker sert ce modèle sans le réentraîner.

Pour changer les données : remplacer `data/cars.csv`, puis `dvc add data/cars.csv`, `dvc repro`, `dvc push -r partage`,
et commiter `data/cars.csv.dvc`, `dvc.lock` et `models/metrics.json`.

## Suivi des entraînements avec MLflow

Chaque entraînement (`dvc repro` ou `src/train.py`) enregistre ses réglages, ses scores et le modèle retenu dans MLflow.
Les données de suivi (`mlflow.db`, `mlruns/`) restent sur la machine, hors de Git. Pour les consulter :

```bash
.venv/bin/python -m mlflow ui --backend-store-uri sqlite:///mlflow.db
```

`MLFLOW_TRACKING_URI` permet d'utiliser un serveur commun. Si MLflow n'est pas installé (CI, image Docker), l'entraînement se fait sans suivi.
Chaque entraînement suivi ajoute environ 60 Mo dans `mlruns/`.

## Publication sur Hugging Face

Copier `.env.example` vers `.env` et remplir `HF_REPO_ID` et `HF_TOKEN` (token avec droit d'écriture, à ne pas commiter), puis :

```bash
.venv/bin/python src/publish_hf.py
```

Le dépôt est privé par défaut (`HF_PRIVATE=false` pour le rendre public).

## API autonome

Au démarrage, l'API télécharge le modèle depuis Hugging Face. `MODEL_PATH` lui fait utiliser le modèle local :

```bash
MODEL_PATH=models/model.joblib .venv/bin/python -m uvicorn api.main:app --reload
.venv/bin/python -m unittest discover -s api/tests -v
```

Documentation interactive : http://127.0.0.1:8000/docs. Les prix sont en INR.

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
- `src/params.py` : réglages de l'entraînement
- `src/tracking.py` : suivi MLflow
- `src/publish_hf.py` : publication sur Hugging Face
- `api/` : API autonome
- `dvc.yaml`, `dvc.lock` : pipeline DVC et versions exactes des fichiers
- `app.py` : application Streamlit
- `models/model.joblib` : modèle entraîné, utilisé par l'application
- `models/model.pkl` : le même modèle au format pickle
- `models/metrics.json` : résultats
