import csv
import json
import os


# ============================================================
# CONFIGURATION
# ============================================================

PROCESSED_DIR = "../data/processed"

DATASET_FILE = "../data/dataset.csv"
REVIEW_FILE = "../data/dataset_review.csv"


# ============================================================
# COLONNES DE BASE
# ============================================================

BASE_COLUMNS = [
    "student_id",
    "student_name",
    "birth_date",
    "option",
    "education_type"
]


SUMMARY_COLUMNS = [
    "total",
    "max_total",
    "coefficient_total",
    "average",
    "mention",
    "decision"
]


# ============================================================
# LIRE LES JSON
# ============================================================

valid_rows = []
review_rows = []

all_subjects = set()


files = [
    filename
    for filename in os.listdir(PROCESSED_DIR)
    if filename.lower().endswith(".json")
]


print(f"{len(files)} fichier(s) JSON trouvé(s).")


# ============================================================
# TRAITEMENT DES JSON
# ============================================================

for filename in files:

    filepath = os.path.join(
        PROCESSED_DIR,
        filename
    )

    try:

        with open(
            filepath,
            "r",
            encoding="utf-8"
        ) as file:

            data = json.load(file)


        # ====================================================
        # DONNÉES
        # ====================================================

        student = data.get(
            "student",
            {}
        )

        subjects = data.get(
            "subjects",
            []
        )

        summary = data.get(
            "summary",
            {}
        )

        data_quality = data.get(
            "data_quality",
            {}
        )


        # ====================================================
        # QUALITÉ
        # ====================================================

        quality_status = data_quality.get(
            "status",
            "unknown"
        )


        # ====================================================
        # TYPE DE FORMATION
        # ====================================================

        education_type = data.get(
            "education_type"
        )

        if not education_type:

            option = student.get(
                "option"
            )

            technical_options = {
                "TMEL",
                "TME",
                "F3",
                "G1",
                "G2",
                "G3"
            }

            if (
                option
                and option.upper()
                in technical_options
            ):

                education_type = "technical"

            else:

                education_type = "general"


        # ====================================================
        # LIGNE ÉTUDIANT
        # ====================================================

        row = {

            "student_id":
                data.get("student_id"),

            "student_name":
                student.get("name"),

            "birth_date":
                student.get("birth_date"),

            "option":
                student.get("option"),

            "education_type":
                education_type,

            "total":
                summary.get("total"),

            "max_total":
                summary.get("max_total"),

            "coefficient_total":
                summary.get("coefficient_total"),

            "average":
                summary.get("average"),

            "mention":
                summary.get("mention"),

            "decision":
                summary.get("decision")
        }


        # ====================================================
        # MATIÈRES
        # ====================================================

        for subject in subjects:

            name = subject.get(
                "name"
            )

            if not name:
                continue

            name = name.strip()


            # Ajouter la matière à la liste globale

            all_subjects.add(
                name
            )


            # Score

            row[
                name + "_score"
            ] = subject.get(
                "score"
            )


            # Maximum

            row[
                name + "_max_score"
            ] = subject.get(
                "max_score"
            )


            # Score normalisé

            row[
                name + "_score_normalized"
            ] = subject.get(
                "score_normalized"
            )


            # Coefficient

            row[
                name + "_coefficient"
            ] = subject.get(
                "coefficient"
            )


        # ====================================================
        # AJOUTER AUX LISTES
        # ====================================================

        if quality_status == "valid":

            valid_rows.append(row)

            print(
                f"✓ VALID : {filename}"
            )

        else:

            review_rows.append(row)

            print(
                f"⚠ REVIEW : {filename}"
            )


    except Exception as error:

        print(
            f"❌ Erreur avec {filename} : {error}"
        )


# ============================================================
# CONSTRUIRE LES COLONNES
# ============================================================

columns = []

columns.extend(
    BASE_COLUMNS
)


# ============================================================
# COLONNES DES MATIÈRES
# ============================================================

for subject in sorted(
    all_subjects,
    key=lambda x: x.lower()
):

    columns.append(
        subject + "_score"
    )

    columns.append(
        subject + "_max_score"
    )

    columns.append(
        subject + "_score_normalized"
    )

    columns.append(
        subject + "_coefficient"
    )


# ============================================================
# COLONNES RÉSUMÉ
# ============================================================

columns.extend(
    SUMMARY_COLUMNS
)


# ============================================================
# NORMALISER LES LIGNES
# ============================================================

def normalize_rows(rows):

    result = []

    for row in rows:

        final_row = {}

        for column in columns:

            final_row[column] = row.get(
                column
            )

        result.append(
            final_row
        )

    return result


valid_rows = normalize_rows(
    valid_rows
)

review_rows = normalize_rows(
    review_rows
)


# ============================================================
# ÉCRIRE DATASET PRINCIPAL
# ============================================================

with open(
    DATASET_FILE,
    "w",
    encoding="utf-8",
    newline=""
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=columns
    )

    writer.writeheader()

    writer.writerows(
        valid_rows
    )


# ============================================================
# ÉCRIRE DATASET REVIEW
# ============================================================

with open(
    REVIEW_FILE,
    "w",
    encoding="utf-8",
    newline=""
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=columns
    )

    writer.writeheader()

    writer.writerows(
        review_rows
    )


# ============================================================
# RÉSULTAT
# ============================================================

print()
print("=" * 70)
print("DATASET TERMINÉ")
print("=" * 70)

print(
    f"Étudiants valides  : {len(valid_rows)}"
)

print(
    f"À vérifier         : {len(review_rows)}"
)

print(
    f"Matières détectées : {len(all_subjects)}"
)

print(
    f"Dataset principal  : {DATASET_FILE}"
)

print(
    f"Dataset review     : {REVIEW_FILE}"
)