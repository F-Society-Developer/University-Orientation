import csv
import os
import re


# ============================================================
# CONFIGURATION
# ============================================================

DATASET_FILE = "../data/dataset.csv"
REVIEW_FILE = "../data/dataset_review.csv"
OUTPUT_FILE = "../data/dataset_final.csv"


# ============================================================
# NETTOYAGE
# ============================================================

def clean_value(value):
    """
    Nettoie une valeur provenant du CSV.
    """

    if value is None:
        return ""

    value = str(value)

    # Supprimer les marqueurs ** venant d'un mauvais formatage
    value = value.replace("**", "")

    # Supprimer espaces inutiles
    value = value.strip()

    return value


def clean_column_name(column):
    """
    Nettoie le nom d'une colonne.
    """

    if column is None:
        return ""

    column = clean_value(column)

    # Remplacer certains caractères problématiques
    column = column.replace(" ", "_")
    column = column.replace("-", "_")
    column = column.replace("'", "")
    column = column.replace("é", "e")
    column = column.replace("è", "e")
    column = column.replace("ê", "e")
    column = column.replace("à", "a")
    column = column.replace("â", "a")
    column = column.replace("ç", "c")

    # Supprimer caractères spéciaux
    column = re.sub(
        r"[^a-zA-Z0-9_]",
        "_",
        column
    )

    # Éviter plusieurs _
    column = re.sub(
        r"_+",
        "_",
        column
    )

    return column.strip("_")


# ============================================================
# LIRE CSV
# ============================================================

def read_csv_file(filepath):

    if not os.path.exists(filepath):

        print(
            f"⚠ Fichier introuvable : {filepath}"
        )

        return [], []


    rows = []

    with open(
        filepath,
        "r",
        encoding="utf-8-sig",
        newline=""
    ) as file:

        reader = csv.DictReader(file)

        original_columns = reader.fieldnames or []

        columns = [
            clean_column_name(column)
            for column in original_columns
        ]

        for raw_row in reader:

            row = {}

            for original, cleaned in zip(
                original_columns,
                columns
            ):

                row[cleaned] = clean_value(
                    raw_row.get(original)
                )

            rows.append(row)


    return columns, rows


# ============================================================
# CHARGER DATASET
# ============================================================

print()
print("=" * 70)
print("CHARGEMENT DES DATASETS")
print("=" * 70)


dataset_columns, dataset_rows = read_csv_file(
    DATASET_FILE
)

review_columns, review_rows = read_csv_file(
    REVIEW_FILE
)


print(
    f"Dataset principal : {len(dataset_rows)} lignes"
)

print(
    f"Dataset review    : {len(review_rows)} lignes"
)


# ============================================================
# CONSTRUIRE LA LISTE DES COLONNES
# ============================================================

all_columns = []

for column in dataset_columns + review_columns:

    if column not in all_columns:

        all_columns.append(column)


# ============================================================
# IDENTIFIANT D'UNE LIGNE
# ============================================================

def get_row_key(row):

    """
    Une image représente un document.
    source_image est donc utilisé comme identifiant principal.

    Exemple :

    rel.jpg
    relma1.jpg
    relma2.jpg
    shadowrel.jpeg
    """

    source_image = row.get(
        "source_image",
        ""
    ).strip().lower()

    if source_image:

        return source_image


    # Fallback
    return row.get(
        "student_id",
        ""
    )


# ============================================================
# INDEXER LE DATASET PRINCIPAL
# ============================================================

merged = {}


for row in dataset_rows:

    key = get_row_key(row)

    if not key:
        continue

    merged[key] = row


# ============================================================
# FUSIONNER DATASET REVIEW
# ============================================================

for review_row in review_rows:

    key = get_row_key(review_row)

    if not key:
        continue


    # --------------------------------------------------------
    # Nouvelle image
    # --------------------------------------------------------

    if key not in merged:

        merged[key] = review_row

        continue


    # --------------------------------------------------------
    # Image déjà présente
    # --------------------------------------------------------

    existing_row = merged[key]


    for column in all_columns:

        review_value = review_row.get(
            column,
            ""
        )

        existing_value = existing_row.get(
            column,
            ""
        )


        # ----------------------------------------------------
        # Si review possède une valeur,
        # elle complète la valeur existante
        # ----------------------------------------------------

        if review_value != "":

            existing_row[column] = review_value


# ============================================================
# NETTOYAGE FINAL
# ============================================================

final_rows = []


for row in merged.values():

    final_row = {}

    for column in all_columns:

        value = row.get(
            column,
            ""
        )

        final_row[column] = clean_value(
            value
        )


    final_rows.append(
        final_row
    )


# ============================================================
# TRIER PAR SOURCE IMAGE
# ============================================================

final_rows.sort(
    key=lambda row:
        row.get(
            "source_image",
            ""
        ).lower()
)


# ============================================================
# RÉÉCRIRE LES STUDENT_ID
# ============================================================

for index, row in enumerate(
    final_rows,
    start=1
):

    row["student_id"] = (
        f"STU_{index:04d}"
    )


# ============================================================
# VÉRIFICATION
# ============================================================

print()
print("=" * 70)
print("VÉRIFICATION")
print("=" * 70)


for row in final_rows:

    print(
        f"{row.get('student_id')} | "
        f"{row.get('source_image')} | "
        f"{row.get('student_name')} | "
        f"{row.get('education_type')}"
    )


# ============================================================
# CRÉER LE DOSSIER
# ============================================================

output_dir = os.path.dirname(
    OUTPUT_FILE
)

if output_dir:

    os.makedirs(
        output_dir,
        exist_ok=True
    )


# ============================================================
# SAUVEGARDER
# ============================================================

with open(
    OUTPUT_FILE,
    "w",
    encoding="utf-8",
    newline=""
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=all_columns,
        extrasaction="ignore"
    )

    writer.writeheader()

    writer.writerows(
        final_rows
    )


# ============================================================
# RÉSULTAT
# ============================================================

print()
print("=" * 70)
print("DATASET FINAL TERMINÉ")
print("=" * 70)

print(
    f"Lignes finales : {len(final_rows)}"
)

print(
    f"Nombre de colonnes : {len(all_columns)}"
)

print(
    f"Fichier : {OUTPUT_FILE}"
)

print("=" * 70)