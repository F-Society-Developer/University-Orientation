import re


def normalize_number(text):
    text = text.strip()
    text = text.replace(" ", "")
    text = text.replace(",", ".")

    if not re.fullmatch(r"\d+(?:\.\d+)?", text):
        return None

    return float(text)


def get_position(poly):
    x = min(int(point[0]) for point in poly)
    y = min(int(point[1]) for point in poly)

    return x, y


def extract_general_summary(texts, polys):

    elements = []

    # ==================================================
    # 1. Récupérer textes + positions
    # ==================================================

    for text, poly in zip(texts, polys):

        x, y = get_position(poly)

        elements.append({
            "text": text.strip(),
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

    # ==================================================
    # 2. Trouver "Total."
    # ==================================================

    total_element = None

    for element in elements:

        if element["text"].lower().replace(" ", "") in [
            "total.",
            "total"
        ]:
            total_element = element
            break

    # ==================================================
    # 3. Extraire les valeurs du Total
    # ==================================================

    if total_element:

        total_y = total_element["y"]

        # Les valeurs du total sont proches
        # verticalement de "Total."
        candidates = []

        for element in elements:

            value = normalize_number(element["text"])

            if value is None:
                continue

            distance = abs(element["y"] - total_y)

            if distance <= 100:

                candidates.append({
                    "value": value,
                    "x": element["x"],
                    "y": element["y"],
                    "distance": distance
                })

        # ----------------------------------------------
        # Coefficient total
        # ----------------------------------------------

        coef_candidates = [
            c for c in candidates
            if 1800 <= c["x"] < 2150
        ]

        if coef_candidates:
            best = min(
                coef_candidates,
                key=lambda c: c["distance"]
            )

            summary["coefficient_total"] = int(best["value"])

        # ----------------------------------------------
        # Note totale
        # ----------------------------------------------

        note_candidates = [
            c for c in candidates
            if 2150 <= c["x"] < 2500
        ]

        if note_candidates:
            best = min(
                note_candidates,
                key=lambda c: c["distance"]
            )

            summary["total"] = best["value"]

        # ----------------------------------------------
        # Note maximale totale
        # ----------------------------------------------

        max_candidates = [
            c for c in candidates
            if c["x"] >= 2500
        ]

        if max_candidates:
            best = min(
                max_candidates,
                key=lambda c: c["distance"]
            )

            summary["max_total"] = best["value"]

    # ==================================================
    # 4. Moyenne
    # ==================================================

    moyenne_element = None

    for element in elements:

        text = element["text"].lower()

        if "moyenne" in text:
            moyenne_element = element
            break

    if moyenne_element:

        moyenne_y = moyenne_element["y"]

        candidates = []

        for element in elements:

            value = normalize_number(element["text"])

            if value is None:
                continue

            distance = abs(element["y"] - moyenne_y)

            # La moyenne est généralement à droite
            # de "Moyenne..."
            if (
                distance <= 100
                and element["x"] > 2000
                and value <= 20
            ):
                candidates.append({
                    "value": value,
                    "distance": distance
                })

        if candidates:

            best = min(
                candidates,
                key=lambda c: c["distance"]
            )

            summary["average"] = best["value"]

    # ==================================================
    # 5. Mention
    # ==================================================

    mentions = [
        "Passable",
        "Assez bien",
        "Bien",
        "Très bien",
        "Excellent"
    ]

    for element in elements:

        text = element["text"].strip()

        for mention in mentions:

            if text.lower() == mention.lower():

                summary["mention"] = mention
                break

    # ==================================================
    # 6. Décision
    # ==================================================

    for element in elements:

        text = element["text"].strip()

        if "Décision du Jury" in text:

            if "Admis" in text:
                summary["decision"] = "Admis"

            elif "Ajourné" in text:
                summary["decision"] = "Ajourné"

    return summary