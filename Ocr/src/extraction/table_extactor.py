import re


# Coordonnées approximatives des colonnes de TON relevé
MATIERE_MAX_X = 1000
COEF_MIN_X = 1800
COEF_MAX_X = 2150
NOTE_MIN_X = 2150
NOTE_MAX_X = 2500
NOTE_MAX_MIN_X = 2500

# Zone verticale du tableau
TABLE_MIN_Y = 1400
TABLE_MAX_Y = 2800

# Distance verticale maximale entre une matière et ses valeurs
ROW_Y_TOLERANCE = 150


def get_position(poly):
    """
    Récupère la position approximative d'un texte
    à partir de son polygone OCR.
    """

    x = min(int(point[0]) for point in poly)
    y = min(int(point[1]) for point in poly)

    return x, y
IGNORED_SUBJECTS = {
    "Total.",
    "Total",
}

def classify_column(x):
    """
    Détermine la colonne à partir de la position X.
    """

    if x < MATIERE_MAX_X:
        return "matiere"

    if COEF_MIN_X <= x < COEF_MAX_X:
        return "coefficient"

    if NOTE_MIN_X <= x < NOTE_MAX_X:
        return "note"

    if x >= NOTE_MAX_MIN_X:
        return "note_max"

    return "unknown"


def normalize_number(text):
    """
    Transforme :
        75,00  -> 75.0
        12,23  -> 12.23
        40     -> 40.0
    """

    text = text.strip()
    text = text.replace(" ", "")
    text = text.replace(",", ".")

    # Vérifie que c'est bien un nombre
    if not re.fullmatch(r"\d+(?:\.\d+)?", text):
        return None

    return float(text)


def is_number(text):
    """
    Vérifie si un texte correspond à un nombre.
    """
    return normalize_number(text) is not None


def extract_table(texts, polys):

    elements = []

    # --------------------------------------------------
    # 1. Récupérer les textes + coordonnées
    # --------------------------------------------------

    for text, poly in zip(texts, polys):

        x, y = get_position(poly)

        if TABLE_MIN_Y <= y <= TABLE_MAX_Y:

            elements.append({
                "text": text.strip(),
                "x": x,
                "y": y,
                "column": classify_column(x)
            })

    # --------------------------------------------------
    # 2. Identifier les matières
    # --------------------------------------------------

    subjects = [
        element
        for element in elements
        if element["column"] == "matiere"
        and not is_number(element["text"])
        and element["text"] not in IGNORED_SUBJECTS
    ]

    results = []

    # --------------------------------------------------
    # 3. Pour chaque matière
    # --------------------------------------------------

    for subject in subjects:

        subject_y = subject["y"]

        result = {
            "name": subject["text"],
            "score": None,
            "max_score": None,
            "coefficient": None
        }

        # --------------------------------------------------
        # 4. Chercher la valeur la PLUS PROCHE
        #    de la matière pour chaque colonne
        # --------------------------------------------------

        for column in ["note", "note_max", "coefficient"]:

            candidates = [
                element
                for element in elements
                if element["column"] == column
                and is_number(element["text"])
            ]

            if not candidates:
                continue

            # Trier par distance verticale
            candidates.sort(
                key=lambda element:
                abs(element["y"] - subject_y)
            )

            best = candidates[0]

            distance = abs(best["y"] - subject_y)

            # Une valeur située trop loin n'appartient
            # probablement pas à cette ligne.
            if distance > 70:
                continue

            value = normalize_number(best["text"])

            if value is None:
                continue

            if column == "note":
                result["score"] = value

            elif column == "note_max":
                result["max_score"] = value

            elif column == "coefficient":
                result["coefficient"] = int(value)

        # --------------------------------------------------
        # 5. Garder uniquement les lignes complètes
        # --------------------------------------------------

        if (
            result["score"] is not None
            and result["max_score"] is not None
            and result["coefficient"] is not None
        ):
            results.append(result)

    return results