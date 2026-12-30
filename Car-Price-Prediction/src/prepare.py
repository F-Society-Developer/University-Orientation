"""Chargement et nettoyage des annonces."""
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "data" / "cars.csv"
CLEAN_FILE = ROOT / "data" / "cars_clean.csv"

NUMERIC = ["year", "km_driven", "mileage", "engine", "max_power", "seats"]
CATEGORICAL = ["brand", "model", "fuel", "seller_type", "transmission", "owner"]
FEATURES = NUMERIC + CATEGORICAL
TARGET = "selling_price"


def load_clean():
    df = pd.read_csv(DATA_FILE).drop_duplicates()

    # "23.4 kmpl", "1248 CC", "74 bhp" -> nombres
    for col in ["mileage", "engine", "max_power"]:
        df[col] = pd.to_numeric(
            df[col].astype("string").str.extract(r"(\d+\.?\d*)")[0], errors="coerce"
        ).astype(float)
        df.loc[df[col] == 0, col] = float("nan")  # 0 est impossible ici

    # "Maruti Swift Dzire VDI" -> marque "Maruti", modèle "Swift"
    names = df["name"].str.replace("Land Rover", "Land-Rover").str.split()
    df["brand"] = names.str[0]
    df["model"] = names.str[1]

    # La même annonce peut réapparaître avec des détails techniques différents.
    df = df.drop_duplicates(
        subset=["name", "year", "km_driven", "fuel", "transmission", "owner", TARGET]
    )
    return df[["name"] + FEATURES + [TARGET]].reset_index(drop=True)


def main():
    df = load_clean()
    df.to_csv(CLEAN_FILE, index=False)
    print(f"{len(df)} annonces gardées dans {CLEAN_FILE.name}")


if __name__ == "__main__":
    main()
