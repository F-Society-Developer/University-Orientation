import re


# ============================================================
# UTILITAIRES
# ============================================================

def normalize_text(text):
    """
    Nettoyage général d'un texte.
    """

    if text is None:
        return None

    text = str(text).strip()

    text = re.sub(
        r"\s+",
        " ",
        text
    )

    return text


def normalize_option(option):
    """
    Normalise l'option/série.
    """

    if option is None:
        return None

    option = normalize_text(option)

    return option.upper()


def normalize_score(score, max_score):
    """
    Convertit une note vers une base de 20.

    Exemple :
        75 / 120 -> 12.5 / 20
        80 / 100 -> 16 / 20
    """

    if score is None or max_score is None:
        return None

    if max_score <= 0:
        return None

    normalized = (
        float(score) / float(max_score)
    ) * 20

    return round(normalized, 2)


# ============================================================
# TYPE DE FORMATION
# ============================================================

def detect_education_type(option, subjects):
    """
    Détermine grossièrement le type de relevé.

    Cette fonction pourra être améliorée plus tard.
    """

    option = normalize_option(option)

    technical_options = {
        "TMEL",
        "TME",
        "F3",
        "G2",
        "G3",
        "STI"
    }

    if option in technical_options:
        return "technical"

    technical_keywords = [
        "ELECTROTECHNIQUE",
        "ELECTROTECHNIQUE",
        "AUTOMATISME",
        "INSTALLATION MAINTENANCE",
        "TECHNOLOGIE",
        "DESSIN INDUSTRIEL",
        "GENIE CIVIL",
        "MECANIQUE"
    ]

    for subject in subjects:

        name = normalize_text(
            subject.get("name")
        )

        if not name:
            continue

        name_upper = name.upper()

        for keyword in technical_keywords:

            if keyword in name_upper:
                return "technical"

    return "general"


# ============================================================
# NORMALISATION DES MATIÈRES
# ============================================================

def normalize_subject(subject):
    """
    Normalise une matière provenant du Table Extractor.
    """

    name = normalize_text(
        subject.get("name")
    )

    score = subject.get("score")
    max_score = subject.get("max_score")
    coefficient = subject.get("coefficient")

    return {
        "name": name,
        "score": score,
        "max_score": max_score,
        "score_normalized": normalize_score(
            score,
            max_score
        ),
        "coefficient": coefficient
    }


# ============================================================
# NORMALISATION DU RÉSUMÉ
# ============================================================

def normalize_summary(summary):
    """
    Normalise les informations du résumé.
    """

    if summary is None:
        summary = {}

    return {
        "total": summary.get("total"),
        "max_total": summary.get("max_total"),
        "coefficient_total": summary.get(
            "coefficient_total"
        ),
        "average": summary.get("average"),
        "mention": normalize_text(
            summary.get("mention")
        ),
        "decision": normalize_text(
            summary.get("decision")
        )
    }


# ============================================================
# VALIDATION D'UNE MATIÈRE
# ============================================================

def validate_subject(subject):
    """
    Vérifie qu'une matière contient des données cohérentes.
    """

    errors = []

    name = subject.get("name")
    score = subject.get("score")
    max_score = subject.get("max_score")
    coefficient = subject.get("coefficient")

    if not name:
        errors.append(
            "Nom de matière manquant"
        )

    if score is None:
        errors.append(
            "Note manquante"
        )

    if max_score is None:
        errors.append(
            "Note maximale manquante"
        )

    if coefficient is None:
        errors.append(
            "Coefficient manquant"
        )

    if score is not None and max_score is not None:

        if score < 0:
            errors.append(
                "Note négative"
            )

        if max_score <= 0:
            errors.append(
                "Note maximale invalide"
            )

        if score > max_score:
            errors.append(
                "Note supérieure à la note maximale"
            )

    if coefficient is not None:

        if coefficient <= 0:
            errors.append(
                "Coefficient invalide"
            )

    return errors


# ============================================================
# VALIDATION DU STUDENT
# ============================================================

def validate_student(student):
    """
    Vérifie les informations principales de l'étudiant.
    """

    errors = []

    if not student:
        return [
            "Informations étudiant absentes"
        ]

    if not student.get("name"):
        errors.append(
            "Nom étudiant manquant"
        )

    if not student.get("birth_date"):
        errors.append(
            "Date de naissance manquante"
        )

    if not student.get("option"):
        errors.append(
            "Option manquante"
        )

    return errors


# ============================================================
# NORMALISATION COMPLÈTE
# ============================================================

def normalize_data(
    student,
    subjects,
    summary,
    source_image=None,
    student_id=None
):
    """
    Transforme les résultats des extracteurs
    en structure canonique.
    """

    if student is None:
        student = {}

    if subjects is None:
        subjects = []

    # --------------------------------------------------------
    # Étudiant
    # --------------------------------------------------------

    normalized_student = {
        "name": normalize_text(
            student.get("name")
        ),
        "birth_date": normalize_text(
            student.get("birth_date")
        ),
        "option": normalize_option(
            student.get("option")
        )
    }

    # --------------------------------------------------------
    # Matières
    # --------------------------------------------------------

    normalized_subjects = []

    for subject in subjects:

        normalized_subject = normalize_subject(
            subject
        )

        normalized_subjects.append(
            normalized_subject
        )

    # --------------------------------------------------------
    # Résumé
    # --------------------------------------------------------

    normalized_summary = normalize_summary(
        summary
    )

    # --------------------------------------------------------
    # Type de relevé
    # --------------------------------------------------------

    education_type = detect_education_type(
        normalized_student["option"],
        normalized_subjects
    )

    # --------------------------------------------------------
    # Validation
    # --------------------------------------------------------

    validation_errors = []

    validation_errors.extend(
        validate_student(
            normalized_student
        )
    )

    for subject in normalized_subjects:

        errors = validate_subject(
            subject
        )

        if errors:

            validation_errors.append({
                "subject": subject.get(
                    "name"
                ),
                "errors": errors
            })

    # --------------------------------------------------------
    # Vérification du nombre de matières
    # --------------------------------------------------------

    subjects_count = len(
        normalized_subjects
    )

    if subjects_count == 0:

        validation_errors.append(
            "Aucune matière extraite"
        )

    # --------------------------------------------------------
    # Statut
    # --------------------------------------------------------

    if validation_errors:

        quality_status = "review_required"

    else:

        quality_status = "validated"

    # --------------------------------------------------------
    # Dataset final
    # --------------------------------------------------------

    data = {
        "student_id": student_id,

        "source_image": source_image,

        "student": normalized_student,

        "education_type": education_type,

        "subjects": normalized_subjects,

        "summary": normalized_summary,

        "data_quality": {
            "status": quality_status,
            "subjects_extracted": subjects_count,
            "validation_errors": validation_errors
        }
    }

    return data