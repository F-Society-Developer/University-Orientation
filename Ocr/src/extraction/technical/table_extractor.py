import re
from difflib import SequenceMatcher


# ============================================================
# UTILITAIRES
# ============================================================

def clean_text(text):
    if text is None:
        return ""

    return " ".join(
        str(text).strip().split()
    )


def is_number(text):

    if text is None:
        return False

    text = clean_text(text)
    text = text.replace(",", ".")

    return bool(
        re.fullmatch(
            r"\d+(?:\.\d+)?",
            text
        )
    )


def to_number(text):

    if text is None:
        return None

    text = clean_text(text)
    text = text.replace(",", ".")

    try:

        value = float(text)

        if value.is_integer():
            return int(value)

        return value

    except ValueError:

        return None


def center_x(poly):

    return (
        float(poly[:, 0].min()) +
        float(poly[:, 0].max())
    ) / 2


def center_y(poly):

    return (
        float(poly[:, 1].min()) +
        float(poly[:, 1].max())
    ) / 2


# ============================================================
# MATIÈRES TECHNIQUES ATTENDUES
# ============================================================

TECHNICAL_SUBJECTS = [

    "Installation Maintenance Gestion",

    "Electrotechnique",

    "Automatisme Schéma",

    "Mathématiques Générales",

    "Sciences Physiques",

    "Technologie",

    "Etude d'Equipement",

    "Mesures - Essais",

    "Anglais",

    "Français",

    "Malagasy",

    "Dessin Industriel",

    "Théorique Education Physique et Sportive"
]


# ============================================================
# NORMALISATION POUR COMPARAISON
# ============================================================

def normalize_for_matching(text):

    text = clean_text(text)

    text = text.lower()

    replacements = {

        "é": "e",
        "è": "e",
        "ê": "e",
        "ë": "e",

        "à": "a",
        "â": "a",

        "î": "i",
        "ï": "i",

        "ô": "o",

        "ù": "u",
        "û": "u",

        "ç": "c",

        "'": "",
        "-": " "
    }

    for old, new in replacements.items():

        text = text.replace(
            old,
            new
        )

    # Supprimer les caractères OCR
    # complètement aberrants.
    text = re.sub(
        r"[^a-z0-9 ]",
        "",
        text
    )

    text = re.sub(
        r"\s+",
        " ",
        text
    )

    return text.strip()


def similarity(text1, text2):

    text1 = normalize_for_matching(
        text1
    )

    text2 = normalize_for_matching(
        text2
    )

    return SequenceMatcher(
        None,
        text1,
        text2
    ).ratio()


# ============================================================
# CORRECTION DES ERREURS OCR DES MATIÈRES
# ============================================================

OCR_SUBJECT_CORRECTIONS = {

    # OCR -> vrai nom

    "tuen一":
        "Etude d'Equipement",

    "tuen":
        "Etude d'Equipement",

    "e i":
        "Mesures - Essais",

    "ei":
        "Mesures - Essais",
}


def correct_subject_name(text):

    text = clean_text(text)

    if not text:
        return None

    # --------------------------------------------------------
    # Corrections connues
    # --------------------------------------------------------

    key = text.lower()

    if key in OCR_SUBJECT_CORRECTIONS:

        return OCR_SUBJECT_CORRECTIONS[key]

    # --------------------------------------------------------
    # Fuzzy matching
    # --------------------------------------------------------

    best_subject = text
    best_score = 0

    for subject in TECHNICAL_SUBJECTS:

        score = similarity(
            text,
            subject
        )

        if score > best_score:

            best_score = score
            best_subject = subject

    # Seuil raisonnable.
    # Les corrections spécifiques ci-dessus
    # prennent déjà en charge les OCR très dégradés.

    if best_score >= 0.55:

        return best_subject

    return text


# ============================================================
# CORRECTION NOTE MAX
# ============================================================

def correct_max_score(
    score,
    max_score
):

    if score is None:
        return max_score

    if max_score is None:
        return None

    # --------------------------------------------------------
    # Cas observé sur le relevé technique :
    #
    # 49,50 / 09  -> 49,50 / 60
    # 39,00 / 09  -> 39,00 / 60
    #
    # PaddleOCR lit "60" comme "09".
    # --------------------------------------------------------

    if (
        max_score == 9
        and score > 9
    ):

        return 60

    # --------------------------------------------------------
    # Protection générale
    # --------------------------------------------------------

    if score > max_score:

        possible_max_scores = [
            20,
            40,
            60,
            80,
            100,
            120
        ]

        for candidate in possible_max_scores:

            if score <= candidate:

                return candidate

    return max_score


# ============================================================
# EXTRACTION TABLEAU TECHNIQUE
# ============================================================

def extract_technical_table(
    texts,
    polys
):

    items = []

    # ========================================================
    # 1. TEXTES + POSITIONS
    # ========================================================

    for text, poly in zip(
        texts,
        polys
    ):

        text = clean_text(text)

        if not text:
            continue

        items.append({

            "text": text,

            "x": center_x(poly),

            "y": center_y(poly)
        })


    # ========================================================
    # 2. RECHERCHE DU HEADER
    # ========================================================

    header_items = {}

    for item in items:

        text = (
            item["text"]
            .lower()
            .strip()
        )

        if text in {
            "matières",
            "matieres"
        }:

            header_items[
                "subject"
            ] = item

        elif text in {
            "coef.",
            "coef"
        }:

            header_items[
                "coefficient"
            ] = item

        elif text == "note":

            header_items[
                "score"
            ] = item

        elif text in {
            "note max",
            "notemax"
        }:

            header_items[
                "max_score"
            ] = item


    # ========================================================
    # 3. VÉRIFICATION
    # ========================================================

    if "subject" not in header_items:

        print(
            "[WARNING] "
            "Colonne 'Matières' introuvable."
        )

        return []


    if "coefficient" not in header_items:

        print(
            "[WARNING] "
            "Colonne 'Coef.' introuvable."
        )

        return []


    if "score" not in header_items:

        print(
            "[WARNING] "
            "Colonne 'Note' introuvable."
        )

        return []


    if "max_score" not in header_items:

        print(
            "[WARNING] "
            "Colonne 'Note Max' introuvable."
        )

        return []


    # ========================================================
    # 4. POSITIONS DES COLONNES
    # ========================================================

    subject_x = header_items[
        "subject"
    ]["x"]

    coefficient_x = header_items[
        "coefficient"
    ]["x"]

    score_x = header_items[
        "score"
    ]["x"]

    max_score_x = header_items[
        "max_score"
    ]["x"]


    print(
        "\n===== COLONNES TABLEAU TECHNIQUE ====="
    )

    print(
        f"Matière   X = {subject_x:.0f}"
    )

    print(
        f"Coef      X = {coefficient_x:.0f}"
    )

    print(
        f"Note      X = {score_x:.0f}"
    )

    print(
        f"Note Max  X = {max_score_x:.0f}"
    )


    # ========================================================
    # 5. DÉBUT DU TABLEAU
    # ========================================================

    table_start_y = header_items[
        "subject"
    ]["y"]


    # ========================================================
    # 6. LOCALISER TOTAL
    # ========================================================

    total_y = float("inf")

    for item in items:

        text = (
            item["text"]
            .lower()
            .strip()
        )

        if text in {
            "total",
            "total."
        }:

            if item["y"] > table_start_y:

                total_y = item["y"]

                break


    # ========================================================
    # 7. RÉCUPÉRER LES NOMS DE MATIÈRES
    # ========================================================

    subjects_items = []

    for item in items:

        # uniquement dans le tableau

        if not (
            table_start_y
            <
            item["y"]
            <
            total_y
        ):

            continue


        # ----------------------------------------------------
        # Zone matière
        # ----------------------------------------------------

        if not (
            item["x"]
            <
            (
                coefficient_x
                - 30
            )
        ):

            continue


        text = item["text"]


        # ----------------------------------------------------
        # Ignorer headers
        # ----------------------------------------------------

        if text.lower() in {

            "matières",
            "matieres",

            "coef.",
            "coef",

            "note",

            "note max",

            "total"
        }:

            continue


        # ----------------------------------------------------
        # Une matière doit contenir du texte
        # ----------------------------------------------------

        if not re.search(
            r"[A-Za-zÀ-ÿ]",
            text
        ):

            continue


        subjects_items.append(
            item
        )


    # Trier verticalement

    subjects_items.sort(
        key=lambda item: item["y"]
    )


    # ========================================================
    # 8. EXTRACTION DES LIGNES
    # ========================================================

    subjects = []

    # Tolérance verticale.
    #
    # Les centres Y observés :
    #
    # 590
    # 627
    # 664
    # 697
    # ...
    #
    # environ 35 pixels entre les lignes.

    ROW_TOLERANCE = 15


    for subject in subjects_items:

        subject_y = subject["y"]


        # ----------------------------------------------------
        # Chercher les nombres autour de cette matière
        # ----------------------------------------------------

        row_items = []

        for item in items:

            if abs(
                item["y"]
                -
                subject_y
            ) <= ROW_TOLERANCE:

                row_items.append(
                    item
                )


        # ----------------------------------------------------
        # Valeurs
        # ----------------------------------------------------

        coefficient = None
        score = None
        max_score = None


        # ----------------------------------------------------
        # Coefficient
        # ----------------------------------------------------

        coefficient_candidates = []

        for item in row_items:

            if not is_number(
                item["text"]
            ):
                continue

            distance = abs(
                item["x"]
                -
                coefficient_x
            )

            if distance <= 80:

                coefficient_candidates.append(
                    (
                        distance,
                        item
                    )
                )


        if coefficient_candidates:

            coefficient_candidates.sort(
                key=lambda x: x[0]
            )

            coefficient = to_number(
                coefficient_candidates[0][1][
                    "text"
                ]
            )


        # ----------------------------------------------------
        # Note
        # ----------------------------------------------------

        score_candidates = []

        for item in row_items:

            if not is_number(
                item["text"]
            ):
                continue

            distance = abs(
                item["x"]
                -
                score_x
            )

            if distance <= 70:

                score_candidates.append(
                    (
                        distance,
                        item
                    )
                )


        if score_candidates:

            score_candidates.sort(
                key=lambda x: x[0]
            )

            score = to_number(
                score_candidates[0][1][
                    "text"
                ]
            )


        # ----------------------------------------------------
        # Note maximale
        # ----------------------------------------------------

        max_candidates = []

        for item in row_items:

            if not is_number(
                item["text"]
            ):
                continue

            distance = abs(
                item["x"]
                -
                max_score_x
            )

            if distance <= 80:

                max_candidates.append(
                    (
                        distance,
                        item
                    )
                )


        if max_candidates:

            max_candidates.sort(
                key=lambda x: x[0]
            )

            max_score = to_number(
                max_candidates[0][1][
                    "text"
                ]
            )


        # ====================================================
        # 9. CORRECTION NOTE MAX
        # ====================================================

        max_score = correct_max_score(
            score,
            max_score
        )


        # ====================================================
        # 10. VALIDATION
        # ====================================================

        if (
            coefficient is None
            or score is None
            or max_score is None
        ):

            print(
                f"[WARNING] Ligne incomplète : "
                f"{subject['text']}"
            )

            continue


        # ====================================================
        # 11. CORRECTION NOM
        # ====================================================

        subject_name = correct_subject_name(
            subject["text"]
        )


        # ====================================================
        # 12. AJOUT
        # ====================================================

        subjects.append({

            "name": subject_name,

            "score": score,

            "max_score": max_score,

            "coefficient": coefficient
        })


    # ========================================================
    # 13. AFFICHAGE DEBUG
    # ========================================================

    print(
        "\n===== MATIÈRES TECHNIQUES EXTRAITES ====="
    )

    for subject in subjects:

        print(
            f"{subject['name']:<45}"
            f"{subject['score']:>7} / "
            f"{subject['max_score']:<6}"
            f"Coef: {subject['coefficient']}"
        )


    return subjects