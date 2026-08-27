import re


def get_position(poly):
    x = min(int(point[0]) for point in poly)
    y = min(int(point[1]) for point in poly)

    return x, y


def is_date(text):
    """
    Vérifie si le texte ressemble à une date.
    Exemples :
        05 Mars 2004
        12 Janvier 2003
    """

    months = (
        "janvier|février|fevrier|mars|avril|mai|juin|"
        "juillet|août|aout|septembre|octobre|novembre|décembre|decembre"
    )

    pattern = rf"^\d{{1,2}}\s+(?:{months})\s+\d{{4}}$"

    return bool(
        re.match(
            pattern,
            text.strip(),
            re.IGNORECASE
        )
    )


def clean_text(text):
    """
    Nettoie légèrement le texte OCR.
    """

    return " ".join(text.strip().split())


def extract_student_info(texts, polys):

    elements = []

    # ==================================================
    # 1. Texte + position
    # ==================================================

    for text, poly in zip(texts, polys):

        x, y = get_position(poly)

        elements.append({
            "text": clean_text(text),
            "x": x,
            "y": y
        })

    student = {
        "name": None,
        "birth_date": None,
        "option": None
    }

    # ==================================================
    # 2. Date de naissance
    # ==================================================

    birth_index = None

    for i, element in enumerate(elements):

        text = element["text"].lower()

        if "né(e) le" in text or "ne(e) le" in text:

            birth_index = i

            # Chercher la date juste après
            for next_element in elements[i + 1:i + 5]:

                if is_date(next_element["text"]):

                    student["birth_date"] = next_element["text"]
                    break

            break

    # ==================================================
    # 3. Nom de l'étudiant
    # ==================================================

    # Dans le relevé, le nom se trouve généralement
    # après le titre "RELEVE DES NOTES" et avant
    # les informations "Mme-Mlle-M." / "né(e) le".

    releve_index = None

    for i, element in enumerate(elements):

        text = element["text"].lower().replace(" ", "")

        if "relevedesnotes" in text:
            releve_index = i
            break

    if releve_index is not None:

        candidates = []

        # Déterminer la limite de recherche
        end_index = birth_index if birth_index is not None else len(elements)

        for element in elements[releve_index + 1:end_index]:

            text = element["text"]

            lower = text.lower()

            # Ignorer les textes administratifs
            if (
                "mme" in lower
                or "mlle" in lower
                or "monsieur" in lower
                or "madame" in lower
                or "né" in lower
                or "ne" == lower
                or lower == "à"
                or "centre" in lower
                or "numéro" in lower
                or "numero" in lower
                or "option" in lower
            ):
                continue

            # Ignorer les dates
            if is_date(text):
                continue

            # Ignorer les textes très courts
            if len(text) < 3:
                continue

            candidates.append(element)

        # Le nom est généralement le premier candidat
        # suffisamment long après "RELEVE DES NOTES"
        if candidates:

            student["name"] = candidates[0]["text"]

    # ==================================================
    # 4. Option
    # ==================================================

    for i, element in enumerate(elements):

        text = element["text"].lower().strip()

        if text == "option":

            # Chercher la valeur située juste après
            for next_element in elements[i + 1:i + 4]:

                value = next_element["text"].strip()

                # Une option est généralement courte :
                # S, A, C, D, etc.
                if (
                    len(value) <= 3
                    and not is_date(value)
                    and value
                ):
                    student["option"] = value
                    break

            break

    return student