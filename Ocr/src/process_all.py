import json
import os

from paddleocr import PaddleOCR

from extraction.table_extactor import extract_table
from extraction.student_extractor import extract_student_info
from extraction.summary_extractor import extract_summary


# ============================================================
# CONFIGURATION
# ============================================================

RAW_DIR = "../data/raw"
PROCESSED_DIR = "../data/processed"


# Extensions acceptées
IMAGE_EXTENSIONS = (
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".bmp"
)


# ============================================================
# CRÉER LE DOSSIER DE SORTIE
# ============================================================

os.makedirs(PROCESSED_DIR, exist_ok=True)


# ============================================================
# INITIALISER OCR
# ============================================================

print("Initialisation de PaddleOCR...")

ocr = PaddleOCR(
    lang="fr",
    enable_mkldnn=False
)


# ============================================================
# RÉCUPÉRER LES IMAGES
# ============================================================

images = [
    filename
    for filename in os.listdir(RAW_DIR)
    if filename.lower().endswith(IMAGE_EXTENSIONS)
]


if not images:

    print("Aucune image trouvée dans :", RAW_DIR)
    exit()


print(f"{len(images)} image(s) trouvée(s).")


# ============================================================
# TRAITER CHAQUE IMAGE
# ============================================================

for index, filename in enumerate(images, start=1):

    print("\n")
    print("=" * 70)
    print(f"[{index}/{len(images)}] Traitement : {filename}")
    print("=" * 70)

    image_path = os.path.join(
        RAW_DIR,
        filename
    )

    try:

        # ----------------------------------------------------
        # OCR
        # ----------------------------------------------------

        result = ocr.predict(image_path)

        # ----------------------------------------------------
        # Traiter le résultat
        # ----------------------------------------------------

        for res in result:

            texts = res["rec_texts"]
            polys = res["rec_polys"]

            # ------------------------------------------------
            # Informations étudiant
            # ------------------------------------------------

            student = extract_student_info(
                texts,
                polys
            )

            # ------------------------------------------------
            # Tableau des notes
            # ------------------------------------------------

            subjects = extract_table(
                texts,
                polys
            )

            # ------------------------------------------------
            # Résumé
            # ------------------------------------------------

            summary = extract_summary(
                texts,
                polys
            )

            # ------------------------------------------------
            # JSON final
            # ------------------------------------------------

            data = {
                "source_image": filename,

                "student": student,

                "subjects": subjects,

                "summary": summary
            }

            # ------------------------------------------------
            # Nom du fichier JSON
            # ------------------------------------------------

            base_name = os.path.splitext(filename)[0]

            output_file = os.path.join(
                PROCESSED_DIR,
                base_name + ".json"
            )

            # ------------------------------------------------
            # Sauvegarder
            # ------------------------------------------------

            with open(
                output_file,
                "w",
                encoding="utf-8"
            ) as file:

                json.dump(
                    data,
                    file,
                    ensure_ascii=False,
                    indent=4
                )

            # ------------------------------------------------
            # Affichage
            # ------------------------------------------------

            print("\nÉtudiant :")
            print(
                f"  Nom     : {student['name']}"
            )
            print(
                f"  Naissance : {student['birth_date']}"
            )
            print(
                f"  Option  : {student['option']}"
            )

            print("\nMatières :", len(subjects))

            print(
                f"Moyenne : {summary['average']}"
            )

            print(
                f"Décision : {summary['decision']}"
            )

            print(
                f"\nJSON créé : {output_file}"
            )

    except Exception as error:

        print("\n ERREUR")
        print(f"Image : {filename}")
        print(f"Erreur : {error}")

        # On continue avec l'image suivante
        continue


# ============================================================
# FIN
# ============================================================

print("\n")
print("=" * 70)
print("TRAITEMENT TERMINÉ")
print("=" * 70)

print(
    f"Les résultats sont disponibles dans : {PROCESSED_DIR}"
)