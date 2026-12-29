import re


# ============================================================
# UTILITAIRES
# ============================================================

def normalize_number(text):

    text = text.strip()
    text = text.replace(" ", "")
    text = text.replace(",", ".")

    if not re.fullmatch(
        r"\d+(?:\.\d+)?",
        text
    ):
        return None

    try:
        value = float(text)

        if value.is_integer():
            return int(value)

        return value

    except ValueError:
        return None


def get_position(poly):

    x = min(
        int(point[0])
        for point in poly
    )

    y = min(
        int(point[1])
        for point in poly
    )

    return x, y


# ============================================================
# EXTRACTION DU RÉSUMÉ — RELEVÉ TECHNIQUE
# ============================================================

def extract_technical_summary(texts, polys):

    elements = []

    # ========================================================
    # 1. TEXTES + POSITIONS
    # ========================================================

    for text, poly in zip(texts, polys):

        text = text.strip()

        if not text:
            continue

        x, y = get_position(poly)

        elements.append({
            "text": text,
            "x": x,
            "y": y
        })

    summary = {
        "total": None,
        "max_total": None,
        "coefficient_total": None,
        "average": None,
        "mention": None,
        "decision": None
    }

    # ========================================================
    # 2. LOCALISER "TOTAL"
    # ========================================================

    total_element = None

    for element in elements:

        normalized = (
            element["text"]
            .lower()
            .replace(" ", "")
            .replace(".", "")
        )

        if normalized == "total":

            total_element = element
            break

    # ========================================================
    # 3. EXTRACTION DU TOTAL TECHNIQUE
    # ========================================================

    if total_element:

        total_y = total_element["y"]

        candidates = []

        for element in elements:

            value = normalize_number(
                element["text"]
            )

            if value is None:
                continue

            # Le total est sur la même ligne
            if abs(
                element["y"] - total_y
            ) > 50:

                continue

            candidates.append({
                "value": value,
                "x": element["x"],
                "y": element["y"]
            })

        # ----------------------------------------------------
        # Dans le relevé technique :
        #
        # Coef total : X ≈ 743
        # Total      : X ≈ 827
        # Max total  : X ≈ 994
        # ----------------------------------------------------

        coef_candidates = [
            c
            for c in candidates
            if 680 <= c["x"] <= 800
        ]

        total_candidates = [
            c
            for c in candidates
            if 800 <= c["x"] <= 920
        ]

        max_candidates = [
            c
            for c in candidates
            if 920 <= c["x"] <= 1050
        ]

        # ----------------------------------------------------
        # Coefficient total
        # ----------------------------------------------------

        if coef_candidates:

            best = min(
                coef_candidates,
                key=lambda c: abs(
                    c["x"] - 743
                )
            )

            summary[
                "coefficient_total"
            ] = int(best["value"])

        # ----------------------------------------------------
        # Total
        # ----------------------------------------------------

        if total_candidates:

            best = min(
                total_candidates,
                key=lambda c: abs(
                    c["x"] - 827
                )
            )

            summary[
                "total"
            ] = best["value"]

        # ----------------------------------------------------
        # Total maximum
        # ----------------------------------------------------

        if max_candidates:

            best = min(
                max_candidates,
                key=lambda c: abs(
                    c["x"] - 994
                )
            )

            summary[
                "max_total"
            ] = best["value"]

    # ========================================================
    # 4. MOYENNE
    # ========================================================

    moyenne_element = None

    for element in elements:

        text = (
            element["text"]
            .lower()
            .replace(".", "")
        )

        if "moyenne" in text:

            moyenne_element = element
            break

    if moyenne_element:

        moyenne_y = moyenne_element["y"]

        candidates = []

        for element in elements:

            value = normalize_number(
                element["text"]
            )

            if value is None:
                continue

            # ------------------------------------------------
            # La moyenne est sur la même ligne
            # ------------------------------------------------

            if abs(
                element["y"] - moyenne_y
            ) > 50:

                continue

            # ------------------------------------------------
            # Elle se trouve à droite du libellé
            # ------------------------------------------------

            if element["x"] < 750:
                continue

            # Une moyenne technique est toujours
            # comprise entre 0 et 20

            if not 0 <= value <= 20:
                continue

            candidates.append({
                "value": value,
                "x": element["x"],
                "y": element["y"]
            })

        if candidates:

            best = min(
                candidates,
                key=lambda c: abs(
                    c["x"] - 836
                )
            )

            summary[
                "average"
            ] = best["value"]

    # ========================================================
    # 5. MENTION
    # ========================================================

    mentions = {
        "passable": "Passable",
        "assez bien": "Assez bien",
        "bien": "Bien",
        "très bien": "Très bien",
        "excellent": "Excellent"
    }

    for element in elements:

        text = (
            element["text"]
            .strip()
            .lower()
        )

        if text in mentions:

            summary[
                "mention"
            ] = mentions[text]

            break

    # ========================================================
    # 6. DÉCISION
    # ========================================================

    for element in elements:

        text = element["text"].strip()

        normalized = text.lower()

        if "décision du jury" in normalized:

            if "admis" in normalized:

                summary[
                    "decision"
                ] = "Admis"

            elif (
                "ajourné" in normalized
                or "ajourne" in normalized
            ):

                summary[
                    "decision"
                ] = "Ajourné"

            break

    # ========================================================
    # 7. RETOUR
    # ========================================================

    return summary