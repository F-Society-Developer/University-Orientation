import csv
import json
import os


# ============================================================
# CONFIGURATION
# ============================================================

PROCESSED_DIR = "../data/processed"
OUTPUT_FILE = "../data/dataset.csv"


# ============================================================
# ORDRE DES MATIÈRES
# ============================================================

SUBJECTS = [
    "Mathématiques Générales",
    "Sciences Naturelles",
    "Sciences Physiques",
    "Malagasy",
    "Espagnol",
    "Français",
    "Histoire-Géographie",
    "Philosophie",
    "Education Physique et Sportive",
    "Sciences Economiques et Sociales"
]


# ============================================================
# NOMS DES COLONNES
# ============================================================

columns = [
    "student_name",
    "birth_date",
    "option"
]


for subject in SUBJECTS:

    columns.append(
        subject + "_score"
    )

    columns.append(
        subject + "_max_score"
    )

    columns.append(
        subject + "_coefficient"
    )


columns.extend([
    "total",
    "max_total",
    "coefficient_total",
    "average",
    "mention",
    "decision"
])


# ============================================================
# LIRE LES JSON
# ============================================================

rows = []


files = [
    filename
    for filename in os.listdir(PROCESSED_DIR)
    if filename.lower().endswith(".json")
]


print(f"{len(files)} fichier(s) JSON trouvé(s).")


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
        # INFORMATIONS ÉTUDIANT
        # ====================================================

        student = data.get(
            "student",
            {}
        )

        summary = data.get(
            "summary",
            {}
        )

        subjects = data.get(
            "subjects",
            []   
        )


        # ====================================================
        # LIGNE CSV
        # ====================================================

        row = {

            "student_name":
                student.get("name"),

            "birth_date":
                student.get("birth_date"),

            "option":
                student.get("option"),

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

        for subject_name in SUBJECTS:

            row[
                subject_name + "_score"
            ] = None

            row[
                subject_name + "_max_score"
            ] = None

            row[
                subject_name + "_coefficient"
            ] = None


        # ====================================================
        # REMPLIR LES NOTES
        # ====================================================

        for subject in subjects:

            name = subject.get(
                "name",
                ""
            ).strip()

            if name in SUBJECTS:

                row[
                    name + "_score"
                ] = subject.get("score")

                row[
                    name + "_max_score"
                ] = subject.get("max_score")

                row[
                    name + "_coefficient"
                ] = subject.get("coefficient")


        rows.append(row)

        print(
            f"✓ {filename}"
        )


    except Exception as error:

        print(
            f"❌ Erreur avec {filename} : {error}"
        )


# ============================================================
# CRÉER LE DATASET
# ============================================================

with open(
    OUTPUT_FILE,
    "w",
    encoding="utf-8",
    newline=""
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=columns
    )

    writer.writeheader()

    writer.writerows(rows)


# ============================================================
# RÉSULTAT
# ============================================================

print()
print("=" * 70)
print("DATASET CRÉÉ")
print("=" * 70)

print(
    f"Nombre d'étudiants : {len(rows)}"
)

print(
    f"Fichier : {OUTPUT_FILE}"
)