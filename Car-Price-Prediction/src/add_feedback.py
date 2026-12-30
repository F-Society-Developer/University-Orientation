"""Ajoute à cars.csv les prix de vente signalés par les utilisateurs.

    python src/add_feedback.py feedback.json
"""
import json
import sys
from pathlib import Path

import pandas as pd
from prepare import DATA_FILE, TARGET

# Les mêmes colonnes que pour les doublons dans prepare.py.
KEY = ["name", "year", "km_driven", "fuel", "transmission", "owner", TARGET]


def add(rows: list[dict], path: Path = DATA_FILE) -> int:
    """Ajoute les lignes absentes du fichier et renvoie leur nombre."""
    if not rows:
        return 0
    data = pd.read_csv(path)
    new = pd.DataFrame(rows).drop_duplicates(subset=KEY)
    known = set(data[KEY].astype(str).agg("|".join, axis=1))
    new = new[~new[KEY].astype(str).agg("|".join, axis=1).isin(known)]
    if new.empty:
        return 0
    content = path.read_bytes()
    end = "\r\n" if b"\r\n" in content else "\n"
    added = new.reindex(columns=data.columns).to_csv(
        index=False, header=False, lineterminator=end
    )
    if not content.endswith(b"\n"):
        added = end + added
    path.write_bytes(content + added.encode("utf-8"))
    return len(new)


if __name__ == "__main__":
    feedback = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    print(f"{add(feedback)} annonce(s) ajoutée(s)")
