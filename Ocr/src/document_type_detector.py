import re
import unicodedata


# ============================================================
# NORMALISATION
# ============================================================

def normalize_text(text):
    """
    Normalise un texte OCR :
    - minuscules
    - suppression des accents
    - espaces normalisés
    """

    text = text.lower().strip()

    # Suppression des accents
    text = unicodedata.normalize(
        "NFD",
        text
    )

    text = "".join(
        char
        for char in text
        if unicodedata.category(char) != "Mn"
    )

    # Espaces multiples
    text = re.sub(
        r"\s+",
        " ",
        text
    )

    return text


# ============================================================
# MOTS-CLÉS
# ============================================================

TECHNICAL_KEYWORDS = {

    # Très forts indices
    "baccalaureat de l enseignement professionnel": 10,
    "enseignement professionnel": 10,
    "enseignement professionnel et technique": 10,

    # Matières techniques
    "installation maintenance gestion": 8,
    "electrotechnique": 8,
    "automatisme schema": 8,
    "dessin industriel": 6,
    "technologie": 5,

    # Autres indices
    "theorique education physique et sportive": 5
}


GENERAL_KEYWORDS = {

    # Indices caractéristiques
    "baccalaureat de l enseignement secondaire": 10,
    "enseignement secondaire": 10,

    # Matières générales
    "sciences naturelles": 7,
    "espagnol": 5,
    "histoire geographie": 6,
    "philosophie": 6,
    "sciences economiques et sociales": 6
}


# ============================================================
# SCORE
# ============================================================

def calculate_score(
    texts,
    keywords
):

    score = 0

    detected_keywords = []

    for text in texts:

        normalized = normalize_text(text)

        for keyword, weight in keywords.items():

            if keyword in normalized:

                score += weight

                detected_keywords.append({
                    "keyword": keyword,
                    "weight": weight,
                    "text": text
                })

    return score, detected_keywords


# ============================================================
# DÉTECTION
# ============================================================

def detect_document_type(texts):

    general_score, general_matches = calculate_score(
        texts,
        GENERAL_KEYWORDS
    )

    technical_score, technical_matches = calculate_score(
        texts,
        TECHNICAL_KEYWORDS
    )

    # --------------------------------------------------------
    # Affichage diagnostic
    # --------------------------------------------------------

    print()
    print("===== DÉTECTION DU TYPE DE RELEVÉ =====")

    print(
        f"Score général   : {general_score}"
    )

    print(
        f"Score technique : {technical_score}"
    )

    # --------------------------------------------------------
    # Décision
    # --------------------------------------------------------

    if (
        technical_score == 0
        and general_score == 0
    ):

        document_type = "unknown"

    elif (
        technical_score > general_score
    ):

        document_type = "technical"

    elif (
        general_score > technical_score
    ):

        document_type = "general"

    else:

        document_type = "unknown"

    print(
        f"Type de relevé : {document_type}"
    )

    # --------------------------------------------------------
    # Diagnostic
    # --------------------------------------------------------

    if technical_matches:

        print("\nIndices techniques :")

        for match in technical_matches:

            print(
                f"  + {match['text']}"
                f" → {match['weight']} points"
            )

    if general_matches:

        print("\nIndices généraux :")

        for match in general_matches:

            print(
                f"  + {match['text']}"
                f" → {match['weight']} points"
            )

    print()

    return document_type