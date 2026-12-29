import re


# ============================================================
# UTILITAIRES
# ============================================================

def clean_text(text):
    return " ".join(text.strip().split())


def is_number(text):

    text = text.strip().replace(",", ".")

    return bool(
        re.fullmatch(
            r"\d+(?:\.\d+)?",
            text
        )
    )


def to_number(text):

    text = text.strip().replace(",", ".")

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
# EXTRACTION TABLEAU
# ============================================================

def extract_general_table(texts, polys):

    items = []

    for text, poly in zip(texts, polys):

        text = clean_text(text)

        if not text:
            continue

        items.append({
            "text": text,
            "x": center_x(poly),
            "y": center_y(poly)
        })


    # ========================================================
    # 1. RECHERCHE DU HEADER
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

            header_items["subject"] = item

        elif text in {
            "coef.",
            "coef"
        }:

            header_items["coefficient"] = item

        elif text == "note":

            header_items["score"] = item

        elif text in {
            "note max",
            "notemax"
        }:

            header_items["max_score"] = item


    # ========================================================
    # VÉRIFICATION DES COLONNES
    # ========================================================

    if "subject" not in header_items:

        print(
            "[WARNING] Colonne 'Matières' introuvable."
        )

        return []


    subject_header = header_items["subject"]

    table_start_y = subject_header["y"]


    # ========================================================
    # DÉTERMINER LES X DES COLONNES
    # ========================================================

    subject_x = header_items["subject"]["x"]

    coefficient_x = (
        header_items["coefficient"]["x"]
        if "coefficient" in header_items
        else None
    )

    score_x = (
        header_items["score"]["x"]
        if "score" in header_items
        else None
    )

    max_score_x = (
        header_items["max_score"]["x"]
        if "max_score" in header_items
        else None
    )


    print("\n===== COLONNES TABLEAU =====")

    print(
        f"Matière   X = {subject_x:.0f}"
    )

    print(
        f"Coef      X = "
        f"{coefficient_x:.0f}"
        if coefficient_x is not None
        else "Coef      : introuvable"
    )

    print(
        f"Note      X = "
        f"{score_x:.0f}"
        if score_x is not None
        else "Note      : introuvable"
    )

    print(
        f"Note Max  X = "
        f"{max_score_x:.0f}"
        if max_score_x is not None
        else "Note Max  : introuvable"
    )


    # ========================================================
    # 2. LOCALISER TOTAL
    # ========================================================

    total_y = float("inf")

    for item in items:

        text = item["text"].lower().strip()

        if text in {
            "total",
            "total."
        }:

            if item["y"] > table_start_y:

                total_y = item["y"]
                break


    # ========================================================
    # 3. EXTRAIRE LES MATIÈRES
    # ========================================================

    subjects_items = []

    for item in items:

        if not (
            table_start_y < item["y"] < total_y
        ):
            continue


        # -----------------------------------------------
        # Une matière est dans la zone gauche
        # -----------------------------------------------

        if item["x"] >= (
            coefficient_x
            if coefficient_x is not None
            else subject_x + 300
        ):

            continue


        text = item["text"]


        # -----------------------------------------------
        # Ignorer les headers
        # -----------------------------------------------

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


        # -----------------------------------------------
        # Une matière doit contenir des lettres
        # -----------------------------------------------

        if not re.search(
            r"[A-Za-zÀ-ÿ]",
            text
        ):

            continue


        subjects_items.append(item)


    # Trier verticalement

    subjects_items.sort(
        key=lambda item: item["y"]
    )


    # ========================================================
    # 4. EXTRACTION DES VALEURS
    # ========================================================

    subjects = []


    for index, subject in enumerate(
        subjects_items
    ):

        subject_y = subject["y"]


        # ----------------------------------------------------
        # Déterminer les limites verticales
        # ----------------------------------------------------

        if index > 0:

            previous_y = (
                subjects_items[index - 1]["y"]
            )

            upper_limit = (
                previous_y + subject_y
            ) / 2

        else:

            upper_limit = (
                subject_y - 30
            )


        if index < len(subjects_items) - 1:

            next_y = (
                subjects_items[index + 1]["y"]
            )

            lower_limit = (
                subject_y + next_y
            ) / 2

        else:

            lower_limit = (
                subject_y + 30
            )


        # ----------------------------------------------------
        # Recherche des nombres
        # ----------------------------------------------------

        coefficient = None
        score = None
        max_score = None


        for item in items:

            # zone verticale
            if not (
                upper_limit <= item["y"] <= lower_limit
            ):

                continue


            if not is_number(
                item["text"]
            ):

                continue


            x = item["x"]


            # ------------------------------------------------
            # COEFFICIENT
            # ------------------------------------------------

            if coefficient_x is not None:

                if abs(
                    x - coefficient_x
                ) < abs(
                    x - (
                        score_x
                        if score_x is not None
                        else coefficient_x + 100
                    )
                ):

                    # vérifier qu'il est proche
                    if abs(
                        x - coefficient_x
                    ) < 100:

                        coefficient = to_number(
                            item["text"]
                        )


            # ------------------------------------------------
            # NOTE
            # ------------------------------------------------

            if score_x is not None:

                if abs(
                    x - score_x
                ) < 100:

                    score = to_number(
                        item["text"]
                    )


            # ------------------------------------------------
            # NOTE MAX
            # ------------------------------------------------

            if max_score_x is not None:

                if abs(
                    x - max_score_x
                ) < 120:

                    max_score = to_number(
                        item["text"]
                    )


        # ====================================================
        # VALIDATION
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
        # AJOUT
        # ====================================================

        subjects.append({

            "name": subject["text"],

            "score": score,

            "max_score": max_score,

            "coefficient": coefficient

        })


    return subjects