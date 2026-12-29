import re


# ============================================================
# DÉTECTION DU TYPE DE RELEVÉ
# ============================================================

def detect_education_type(texts):
    """
    Détecte automatiquement le type de relevé :

    - general
    - technical
    """

    full_text = " ".join(
        text.strip()
        for text in texts
        if text
    )

    normalized = full_text.lower()

    # ========================================================
    # INDICES TECHNIQUES
    # ========================================================

    technical_keywords = [
        "baccalauréat de l'enseignement professionnel",
        "baccalaureat de l'enseignement professionnel",
        "enseignement technique",
        "electrotechnique",
        "automatisme",
        "installation maintenance",
        "dessin industriel",
        "technologie",
        "maintenance",
        "gestion"
    ]

    technical_score = 0

    for keyword in technical_keywords:

        if keyword in normalized:

            technical_score += 1

    # ========================================================
    # INDICES GÉNÉRAUX
    # ========================================================

    general_keywords = [
        "baccalauréat de l'enseignement général",
        "baccalaureat de l'enseignement general",
        "mathématiques générales",
        "sciences naturelles",
        "sciences économiques et sociales",
        "philosophie",
        "histoire-géographie"
    ]

    general_score = 0

    for keyword in general_keywords:

        if keyword in normalized:

            general_score += 1

    # ========================================================
    # DÉCISION
    # ========================================================

    if technical_score > general_score:

        return "technical"

    if general_score > technical_score:

        return "general"

    # --------------------------------------------------------
    # Fallback
    # --------------------------------------------------------

    if re.search(
        r"professionnel|technique|electrotechnique|automatisme",
        normalized
    ):

        return "technical"

    return "general"