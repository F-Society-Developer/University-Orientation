import json
import os

from paddleocr import PaddleOCR

from normalization.normalizer import normalize_data
from extraction.table_extactor import extract_table
from extraction.student_extractor import extract_student_info
from extraction.summary_extractor import extract_summary
from validation.data_validator import validate_data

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

image_path = "../data/raw/shadowrel.jpeg"

output_dir = "../data/processed"
output_file = os.path.join(output_dir, "shadow5.json")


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
    # print("\n===== TEXTES + POSITIONS =====")

    # for text, poly in zip(texts, polys):

    #     x = int(poly[:, 0].min())
    #     y = int(poly[:, 1].min())

    #     print(
    #         f"X={x:4d} | Y={y:4d} | {text}"
    #     )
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
    # VALIDATION DES DONNÉES
    # ========================================================
    # Première validation
    initial_quality = validate_data(
        student,
        subjects,
        summary
    )


    data_quality = validate_data(
        student,
        subjects,
        summary
    )

    normalized_data = normalize_data(
    student=student,
    subjects=subjects,
    summary=summary,
    source_image=os.path.basename(image_path),
    student_id="STU_0001"
    )

    # Validation des données normalisées
    final_quality = validate_data(
        normalized_data["student"],
        normalized_data["subjects"],
        normalized_data["summary"]
    )
    normalized_data["data_quality"] = data_quality
    normalized_data["final_quality"] = final_quality
    # ========================================================
    # 5. Construire les données finales
    # ========================================================

    # data = {
    #     "student": student,
    #     "subjects": subjects,
    #     "summary": summary
    # }
    data = normalized_data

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