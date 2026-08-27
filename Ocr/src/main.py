import json
import os

from paddleocr import PaddleOCR


from extraction.table_extactor import extract_table
from extraction.student_extractor import extract_student_info
from extraction.summary_extractor import extract_summary


# ============================================================
# 1. Configuration OCR
# ============================================================

ocr = PaddleOCR(
    lang="fr",
    enable_mkldnn=False
)


# ============================================================
# 2. Chemins
# ============================================================

image_path = "../data/raw/rel.jpg"

output_dir = "../data/processed"
output_file = os.path.join(output_dir, "releve1.json")


# Créer le dossier si nécessaire
os.makedirs(output_dir, exist_ok=True)


# ============================================================
# 3. Lancer OCR
# ============================================================

print("===== LANCEMENT OCR =====")

result = ocr.predict(image_path)


# ============================================================
# 4. Traiter le résultat OCR
# ============================================================

for res in result:

    texts = res["rec_texts"]
    polys = res["rec_polys"]

    # --------------------------------------------------------
    # Extraction des informations étudiant
    # --------------------------------------------------------

    student = extract_student_info(texts,polys)

    # --------------------------------------------------------
    # Extraction du tableau des notes
    # --------------------------------------------------------

    subjects = extract_table(
        texts,
        polys
    )

    # --------------------------------------------------------
    # Extraction du résumé
    # --------------------------------------------------------

    summary = extract_summary(texts,polys)

    # ========================================================
    # 5. Construire les données finales
    # ========================================================

    data = {
        "student": student,
        "subjects": subjects,
        "summary": summary
    }


    # ========================================================
    # 6. Affichage
    # ========================================================

    print("\n")
    print("========================================")
    print("        INFORMATIONS ÉTUDIANT")
    print("========================================")

    print(f"Nom          : {student['name']}")
    print(f"Date naissance : {student['birth_date']}")
    print(f"Option       : {student['option']}")


    print("\n")
    print("========================================")
    print("             TABLEAU DES NOTES")
    print("========================================")

    for subject in subjects:

        print(
            f"{subject['name']:<40} "
            f"{subject['score']:>6} / {subject['max_score']:<6} "
            f"Coef: {subject['coefficient']}"
        )


    print("\n")
    print("========================================")
    print("                 RÉSUMÉ")
    print("========================================")

    print(f"Total             : {summary['total']}")
    print(f"Total maximum     : {summary['max_total']}")
    print(f"Coefficient total : {summary['coefficient_total']}")
    print(f"Moyenne           : {summary['average']}")
    print(f"Mention           : {summary['mention']}")
    print(f"Décision          : {summary['decision']}")


    # ========================================================
    # 7. Sauvegarder en JSON
    # ========================================================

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


    print("\n")
    print("========================================")
    print("       JSON GÉNÉRÉ AVEC SUCCÈS")
    print("========================================")

    print(f"Fichier : {output_file}")