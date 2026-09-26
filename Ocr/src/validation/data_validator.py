import math
import re


# ============================================================
# CONSTANTES
# ============================================================

VALID_EDUCATION_TYPES = {
    "general",
    "technical"
}

MIN_SUBJECTS_WARNING = 5

# Tolérance pour comparer les nombres OCR/calculés
NUMERIC_TOLERANCE = 0.15


# ============================================================
# UTILITAIRES
# ============================================================

def is_valid_number(value):
    """
    Vérifie qu'une valeur est un nombre exploitable.
    """

    return (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and math.isfinite(value)
    )


def normalize_name(text):
    """
    Normalise légèrement un nom de matière.
    """

    if not isinstance(text, str):
        return ""

    return " ".join(
        text.strip().lower().split()
    )


def is_suspicious_subject_name(name):
    """
    Détecte les noms probablement mal reconnus par l'OCR.

    Exemples :
        tuen一
        e i
        x
        abc
    """

    if not isinstance(name, str):
        return True

    name = name.strip()

    if not name:
        return True

    # Trop court
    if len(name) < 3:
        return True

    words = name.split()

    # Exemple : "e i"
    if len(words) <= 2 and all(
        len(word) <= 2
        for word in words
    ):
        return True

    # Présence de caractères non latins suspects
    suspicious_chars = re.findall(
        r"[^\wÀ-ÿ\s'-]",
        name,
        flags=re.UNICODE
    )

    if suspicious_chars:
        return True

    return False


def add_error(errors, message):
    """
    Ajoute une erreur sans créer de doublon.
    """

    if message not in errors:
        errors.append(message)


# ============================================================
# VALIDATION D'UNE MATIÈRE
# ============================================================

def validate_subject(subject):
    """
    Valide une matière extraite par OCR.
    """

    errors = []

    name = subject.get("name")

    score = subject.get("score")
    max_score = subject.get("max_score")
    coefficient = subject.get("coefficient")

    # --------------------------------------------------------
    # Nom
    # --------------------------------------------------------

    if not name or not isinstance(name, str):

        add_error(
            errors,
            "Nom de matière invalide"
        )

    else:

        if is_suspicious_subject_name(name):

            add_error(
                errors,
                "Nom de matière potentiellement mal reconnu par OCR"
            )

    # --------------------------------------------------------
    # Score
    # --------------------------------------------------------

    if not is_valid_number(score):

        add_error(
            errors,
            "Note invalide ou absente"
        )

    # --------------------------------------------------------
    # Note maximale
    # --------------------------------------------------------

    if not is_valid_number(max_score):

        add_error(
            errors,
            "Note maximale invalide ou absente"
        )

    # --------------------------------------------------------
    # Coefficient
    # --------------------------------------------------------

    if not is_valid_number(coefficient):

        add_error(
            errors,
            "Coefficient invalide ou absent"
        )

    # --------------------------------------------------------
    # Vérifications score / max
    # --------------------------------------------------------

    if (
        is_valid_number(score)
        and is_valid_number(max_score)
    ):

        if score < 0:

            add_error(
                errors,
                "Note négative"
            )

        if max_score <= 0:

            add_error(
                errors,
                "Note maximale invalide"
            )

        if score > max_score:

            add_error(
                errors,
                "Note supérieure à la note maximale"
            )

    # --------------------------------------------------------
    # Coefficient
    # --------------------------------------------------------

    if is_valid_number(coefficient):

        if coefficient <= 0:

            add_error(
                errors,
                "Coefficient invalide"
            )

        if coefficient != int(coefficient):

            add_error(
                errors,
                "Coefficient non entier"
            )

    return errors


# ============================================================
# VALIDATION ÉTUDIANT
# ============================================================

def validate_student(student):

    errors = []

    if not isinstance(student, dict):

        return [
            "Informations étudiant invalides"
        ]

    name = student.get("name")
    birth_date = student.get("birth_date")
    option = student.get("option")

    # --------------------------------------------------------
    # Nom
    # --------------------------------------------------------

    if not name:

        add_error(
            errors,
            "Nom de l'étudiant absent"
        )

    elif not isinstance(name, str):

        add_error(
            errors,
            "Nom de l'étudiant invalide"
        )

    elif len(name.strip().split()) < 2:

        add_error(
            errors,
            "Nom de l'étudiant potentiellement mal reconnu"
        )

    # --------------------------------------------------------
    # Date naissance
    # --------------------------------------------------------

    if not birth_date:

        add_error(
            errors,
            "Date de naissance absente"
        )

    # --------------------------------------------------------
    # Option
    # --------------------------------------------------------

    if not option:

        add_error(
            errors,
            "Option absente"
        )

    return errors


# ============================================================
# VALIDATION TYPE D'ENSEIGNEMENT
# ============================================================

def validate_education_type(education_type):

    errors = []

    if not education_type:

        errors.append(
            "Type d'enseignement absent"
        )

        return errors

    if education_type not in VALID_EDUCATION_TYPES:

        errors.append(
            f"Type d'enseignement invalide : "
            f"{education_type}"
        )

    return errors


# ============================================================
# CALCUL DES VALEURS DEPUIS LES MATIÈRES
# ============================================================

def calculate_subject_totals(subjects):

    total = 0.0
    max_total = 0.0
    coefficient_total = 0

    valid_subjects = 0

    for subject in subjects:

        score = subject.get("score")
        max_score = subject.get("max_score")
        coefficient = subject.get("coefficient")

        if not (
            is_valid_number(score)
            and is_valid_number(max_score)
            and is_valid_number(coefficient)
        ):
            continue

        total += score
        max_total += max_score
        coefficient_total += coefficient

        valid_subjects += 1

    return {
        "total": total,
        "max_total": max_total,
        "coefficient_total": coefficient_total,
        "subjects_count": valid_subjects
    }


# ============================================================
# CALCUL MOYENNE
# ============================================================

def calculate_average(subjects):

    weighted_total = 0.0
    coefficient_total = 0.0

    for subject in subjects:

        score = subject.get("score")
        max_score = subject.get("max_score")
        coefficient = subject.get("coefficient")

        if not (
            is_valid_number(score)
            and is_valid_number(max_score)
            and is_valid_number(coefficient)
        ):
            continue

        if max_score <= 0:
            continue

        normalized_score = (
            score / max_score
        ) * 20

        weighted_total += (
            normalized_score * coefficient
        )

        coefficient_total += coefficient

    if coefficient_total == 0:
        return None

    return round(
        weighted_total / coefficient_total,
        2
    )


# ============================================================
# VALIDATION RÉSUMÉ
# ============================================================

def validate_summary(summary):

    errors = []

    if not isinstance(summary, dict):

        return [
            "Résumé invalide"
        ]

    total = summary.get("total")
    max_total = summary.get("max_total")
    coefficient_total = summary.get(
        "coefficient_total"
    )
    average = summary.get("average")

    # --------------------------------------------------------
    # Total
    # --------------------------------------------------------

    if total is not None:

        if not is_valid_number(total):

            add_error(
                errors,
                "Total invalide"
            )

    # --------------------------------------------------------
    # Maximum
    # --------------------------------------------------------

    if max_total is not None:

        if not is_valid_number(max_total):

            add_error(
                errors,
                "Total maximum invalide"
            )

    # --------------------------------------------------------
    # Cohérence total
    # --------------------------------------------------------

    if (
        is_valid_number(total)
        and is_valid_number(max_total)
    ):

        if total < 0:

            add_error(
                errors,
                "Total négatif"
            )

        if max_total <= 0:

            add_error(
                errors,
                "Total maximum invalide"
            )

        if total > max_total:

            add_error(
                errors,
                "Total supérieur au total maximum"
            )

    # --------------------------------------------------------
    # Coefficient
    # --------------------------------------------------------

    if coefficient_total is not None:

        if not is_valid_number(
            coefficient_total
        ):

            add_error(
                errors,
                "Coefficient total invalide"
            )

        elif coefficient_total <= 0:

            add_error(
                errors,
                "Coefficient total invalide"
            )

        elif coefficient_total != int(
            coefficient_total
        ):

            add_error(
                errors,
                "Coefficient total non entier"
            )

    # --------------------------------------------------------
    # Moyenne
    # --------------------------------------------------------

    if average is not None:

        if not is_valid_number(average):

            add_error(
                errors,
                "Moyenne invalide"
            )

        elif not 0 <= average <= 20:

            add_error(
                errors,
                "Moyenne hors intervalle 0-20"
            )

    return errors


# ============================================================
# VALIDATION COHÉRENCE MATIÈRES / RÉSUMÉ
# ============================================================

def validate_summary_consistency(
    subjects,
    summary
):

    errors = []

    calculated = calculate_subject_totals(
        subjects
    )

    total = summary.get("total")
    max_total = summary.get("max_total")
    coefficient_total = summary.get(
        "coefficient_total"
    )

    # --------------------------------------------------------
    # Total
    # --------------------------------------------------------

    if (
        is_valid_number(total)
        and calculated["subjects_count"] > 0
    ):

        if abs(
            total - calculated["total"]
        ) > NUMERIC_TOLERANCE:

            add_error(
                errors,
                "Le total du résumé ne correspond "
                "pas au total des matières"
            )

    # --------------------------------------------------------
    # Total maximum
    # --------------------------------------------------------

    if (
        is_valid_number(max_total)
        and calculated["subjects_count"] > 0
    ):

        if abs(
            max_total
            - calculated["max_total"]
        ) > NUMERIC_TOLERANCE:

            add_error(
                errors,
                "Le total maximum du résumé ne "
                "correspond pas aux matières"
            )

    # --------------------------------------------------------
    # Coefficient total
    # --------------------------------------------------------

    if (
        is_valid_number(coefficient_total)
        and calculated["subjects_count"] > 0
    ):

        if coefficient_total != calculated[
            "coefficient_total"
        ]:

            add_error(
                errors,
                "Le coefficient total du résumé "
                "ne correspond pas aux matières"
            )

    # --------------------------------------------------------
    # Moyenne
    # --------------------------------------------------------

    average = summary.get("average")

    calculated_average = calculate_average(
        subjects
    )

    if (
        is_valid_number(average)
        and calculated_average is not None
    ):

        if abs(
            average - calculated_average
        ) > NUMERIC_TOLERANCE:

            add_error(
                errors,
                "La moyenne du résumé ne correspond "
                "pas à la moyenne calculée"
            )

    return errors


# ============================================================
# VALIDATION GLOBALE
# ============================================================

def validate_data(
    student,
    subjects,
    summary,
    education_type=None
):

    validation_errors = []
    warnings = []

    # ========================================================
    # ÉTUDIANT
    # ========================================================

    student_errors = validate_student(
        student
    )

    if student_errors:

        validation_errors.append({
            "section": "student",
            "errors": student_errors
        })

    # ========================================================
    # TYPE ENSEIGNEMENT
    # ========================================================

    education_errors = validate_education_type(
        education_type
    )

    if education_errors:

        validation_errors.append({
            "section": "education_type",
            "errors": education_errors
        })

    # ========================================================
    # MATIÈRES
    # ========================================================

    if not isinstance(subjects, list):

        validation_errors.append({
            "section": "subjects",
            "errors": [
                "Liste des matières invalide"
            ]
        })

        subjects = []

    for subject in subjects:

        errors = validate_subject(
            subject
        )

        if errors:

            validation_errors.append({
                "subject": subject.get(
                    "name",
                    "UNKNOWN"
                ),
                "errors": errors
            })

    # ========================================================
    # NOMBRE DE MATIÈRES
    # ========================================================

    if len(subjects) == 0:

        validation_errors.append({
            "section": "subjects",
            "errors": [
                "Aucune matière extraite"
            ]
        })

    elif len(subjects) < MIN_SUBJECTS_WARNING:

        warnings.append({
            "type": "few_subjects",
            "message": (
                f"Seulement {len(subjects)} "
                f"matières ont été extraites"
            )
        })

    # ========================================================
    # DOUBLONS
    # ========================================================

    names = [
        normalize_name(
            subject.get("name", "")
        )
        for subject in subjects
    ]

    duplicates = {
        name
        for name in names
        if name and names.count(name) > 1
    }

    if duplicates:

        warnings.append({
            "type": "duplicate_subjects",
            "subjects": list(duplicates)
        })

    # ========================================================
    # NOMS OCR SUSPECTS
    # ========================================================

    suspicious_subjects = []

    for subject in subjects:

        name = subject.get(
            "name",
            ""
        )

        if is_suspicious_subject_name(name):

            suspicious_subjects.append(name)

    if suspicious_subjects:

        warnings.append({
            "type": "suspicious_subject_names",
            "subjects": suspicious_subjects
        })

    # ========================================================
    # RÉSUMÉ
    # ========================================================

    summary_errors = validate_summary(
        summary
    )

    if summary_errors:

        validation_errors.append({
            "section": "summary",
            "errors": summary_errors
        })

    # ========================================================
    # COHÉRENCE RÉSUMÉ / MATIÈRES
    # ========================================================

    consistency_errors = (
        validate_summary_consistency(
            subjects,
            summary
        )
    )

    if consistency_errors:

        validation_errors.append({
            "section": "summary_consistency",
            "errors": consistency_errors
        })

    # ========================================================
    # CALCULS
    # ========================================================

    calculated = calculate_subject_totals(
        subjects
    )

    # ========================================================
    # STATUT FINAL
    # ========================================================

    if validation_errors:

        status = "review_required"

    elif warnings:

        status = "valid_with_warnings"

    else:

        status = "valid"

    # ========================================================
    # RESULTAT
    # ========================================================

    return {

        "status": status,

        "subjects_extracted": len(
            subjects
        ),

        "subjects_valid": calculated[
            "subjects_count"
        ],

        "validation_errors":
            validation_errors,

        "warnings":
            warnings,

        "calculated": {

            "total":
                round(
                    calculated["total"],
                    2
                ),

            "max_total":
                round(
                    calculated["max_total"],
                    2
                ),

            "coefficient_total":
                calculated[
                    "coefficient_total"
                ],

            "average":
                calculate_average(
                    subjects
                )
        }
    }