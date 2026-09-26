import re


# ============================================================
# UTILITAIRES
# ============================================================

def clean_text(text):
    return " ".join(text.strip().split())


def normalize_date(text):
    """
    Extrait une date du type :
    02 Janvier 2005
    05 Mars 2004
    """

    months = (
        "janvier|février|fevrier|mars|avril|mai|juin|"
        "juillet|août|aout|septembre|octobre|novembre|"
        "décembre|decembre"
    )

    pattern = rf"\b\d{{1,2}}\s+(?:{months})\s+\d{{4}}\b"

    match = re.search(
        pattern,
        text,
        re.IGNORECASE
    )

    if match:
        return match.group(0)

    return None


def normalize_spaces(text):
    return re.sub(r"\s+", " ", text).strip()


# ============================================================
# VALIDATION NOM
# ============================================================

def is_valid_name(text):
    """
    Vérifie si un texte ressemble réellement
    à un nom/prénom d'étudiant.
    """

    text = clean_text(text)

    if not text:
        return False

    upper = text.upper()

    # --------------------------------------------------------
    # Textes explicitement interdits
    # --------------------------------------------------------

    forbidden = [
        "OFFICE DU BACCALAUREAT",
        "OFFICE DU BACCALAURÉAT",
        "UNIVERSITE DE FIANARANTSOA",
        "UNIVERSITÉ DE FIANARANTSOA",
        "BACCALAUREAT DE L'ENSEIGNEMENT GENERAL",
        "BACCALAURÉAT DE L'ENSEIGNEMENT SECONDAIRE",
        "RELEVEDESNOTES",
        "RELEVE DES NOTES",
        "M. ",
        "MME ",
        "MONSIEUR",
        "MADAME",
    ]

    for forbidden_text in forbidden:

        if forbidden_text in upper:
            return False

    # --------------------------------------------------------
    # Labels
    # --------------------------------------------------------

    forbidden_words = [
        "OPTION",
        "CENTRE",
        "NUMERO",
        "INSCRIPTION",
        "ANNEE",
        "ANNÉE",
        "NE LE",
        "NÉ LE",
        "NE(E) LE",
        "NÉ(E) LE",
        "A TAMBOHOBE",
    ]

    for word in forbidden_words:

        if word in upper:
            return False

    # --------------------------------------------------------
    # Un nom doit contenir plusieurs mots
    # --------------------------------------------------------

    words = text.split()

    if len(words) < 2:
        return False

    # --------------------------------------------------------
    # Pas de chiffres
    # --------------------------------------------------------

    if any(char.isdigit() for char in text):
        return False

    # --------------------------------------------------------
    # Nombre de mots réellement alphabétiques
    # --------------------------------------------------------

    alpha_words = [
        word
        for word in words
        if any(char.isalpha() for char in word)
    ]

    if len(alpha_words) < 2:
        return False

    # --------------------------------------------------------
    # Éviter les phrases trop longues
    # --------------------------------------------------------

    if len(words) > 8:
        return False

    return True


# ============================================================
# EXTRACTION ÉTUDIANT
# ============================================================

def extract_student_info(texts, polys):

    items = []

    for text, poly in zip(texts, polys):

        text = clean_text(text)

        if not text:
            continue

        x = int(poly[:, 0].min())
        y = int(poly[:, 1].min())

        x_center = int(
            (poly[:, 0].min() + poly[:, 0].max()) / 2
        )

        y_center = int(
            (poly[:, 1].min() + poly[:, 1].max()) / 2
        )

        items.append({
            "text": text,
            "x": x,
            "y": y,
            "x_center": x_center,
            "y_center": y_center
        })


    # ========================================================
    # NOM
    # ========================================================

    name = None

    # --------------------------------------------------------
    # CAS 1
    #
    # Monsieur RANDRIANAIVO Harimahefa Christophe
    # Madame XXXXX
    # M. XXXXX
    # Mme XXXXX
    # --------------------------------------------------------

    title_pattern = re.compile(
        r"^(?:Monsieur|Madame|Mme|M\.|Mlle|Mlle\.)\s+(.+)$",
        re.IGNORECASE
    )

    for item in items:

        match = title_pattern.match(
            item["text"]
        )

        if not match:
            continue

        candidate = clean_text(
            match.group(1)
        )

        if is_valid_name(candidate):

            name = candidate
            break


    # --------------------------------------------------------
    # CAS 2
    #
    # Mme-Mlle-M.
    # NGEHO Andrianina Antonio Claret
    #
    # On cherche un texte proche du titre.
    # --------------------------------------------------------

    if name is None:

        title_item = None

        for item in items:

            normalized = (
                item["text"]
                .upper()
                .replace("-", "")
                .replace(" ", "")
            )

            if normalized in [
                "MMEMLLEM.",
                "MMEMLLEM",
            ]:

                title_item = item
                break


        if title_item:

            candidates = []

            for item in items:

                if item is title_item:
                    continue

                # Le nom doit être proche verticalement
                if abs(
                    item["y_center"] -
                    title_item["y_center"]
                ) > 180:

                    continue

                # Le nom doit généralement être
                # à droite du titre
                if item["x_center"] <= title_item["x_center"]:
                    continue

                if not is_valid_name(item["text"]):
                    continue

                candidates.append(item)


            if candidates:

                candidates.sort(
                    key=lambda item: (
                        abs(
                            item["y_center"] -
                            title_item["y_center"]
                        ),
                        item["x_center"]
                    )
                )

                name = candidates[0]["text"]


    # --------------------------------------------------------
    # CAS 3
    #
    # Si le relevé contient directement :
    #
    # Monsieur RANDRIANAIVO...
    #
    # le CAS 1 suffit normalement.
    #
    # Sinon on recherche dans la zone des informations
    # personnelles.
    # --------------------------------------------------------

    if name is None:

        candidates = []

        for item in items:

            # Zone approximative des informations étudiant
            if not (
                450 <= item["y_center"] <= 1000
            ):
                continue

            if not is_valid_name(item["text"]):
                continue

            # Vérifier qu'il n'agit pas d'une date
            if normalize_date(item["text"]):
                continue

            # Ne pas prendre un texte placé à droite
            # correspondant à l'adresse
            if item["x_center"] > 1900:
                continue

            candidates.append(item)


        if candidates:

            # On privilégie les textes les plus hauts
            candidates.sort(
                key=lambda item: (
                    item["y_center"],
                    item["x_center"]
                )
            )

            name = candidates[0]["text"]


    # ========================================================
    # DATE DE NAISSANCE
    # ========================================================

    birth_date = None

    # --------------------------------------------------------
    # Cas :
    #
    # Né le 02 Janvier 2005
    # Né(e) le 05 Mars 2004
    # --------------------------------------------------------

    birth_pattern = re.compile(
        r"(?:né|née|ne)"
        r"(?:\s*\(e\))?"
        r"\s+le\s+"
        r"(.+)",
        re.IGNORECASE
    )

    for item in items:

        match = birth_pattern.search(
            item["text"]
        )

        if match:

            date = normalize_date(
                match.group(1)
            )

            if date:

                birth_date = date
                break


    # --------------------------------------------------------
    # Cas date séparée
    #
    # né(e) le
    # 05 Mars 2004
    # --------------------------------------------------------

    if birth_date is None:

        birth_label = None

        for item in items:

            if re.search(
                r"né(?:e)?(?:\(e\))?\s+le",
                item["text"],
                re.IGNORECASE
            ):

                birth_label = item
                break


        if birth_label:

            candidates = []

            for item in items:

                if item is birth_label:
                    continue

                if not normalize_date(
                    item["text"]
                ):
                    continue

                # Même zone verticale
                if abs(
                    item["y_center"] -
                    birth_label["y_center"]
                ) > 120:

                    continue

                candidates.append(item)


            if candidates:

                candidates.sort(
                    key=lambda item: (
                        abs(
                            item["y_center"] -
                            birth_label["y_center"]
                        ),
                        item["x_center"]
                    )
                )

                birth_date = normalize_date(
                    candidates[0]["text"]
                )


    # --------------------------------------------------------
    # Dernier recours : date dans la zone personnelle
    # --------------------------------------------------------

    if birth_date is None:

        for item in items:

            date = normalize_date(
                item["text"]
            )

            if not date:
                continue

            if 450 <= item["y_center"] <= 1000:

                birth_date = date
                break


    # ========================================================
    # OPTION
    # ========================================================

    option = None

    for item in items:

        if item["text"].strip().lower() != "option":
            continue

        candidates = []

        for other in items:

            if other is item:
                continue

            # Même ligne
            if abs(
                other["y_center"] -
                item["y_center"]
            ) > 60:

                continue

            # À droite
            if other["x_center"] <= item["x_center"]:
                continue

            # Une option est généralement très courte
            if len(other["text"].strip()) > 5:
                continue

            candidates.append(other)


        if candidates:

            candidates.sort(
                key=lambda x: x["x_center"]
            )

            option = candidates[0]["text"].strip()

        break


    # ========================================================
    # RESULTAT
    # ========================================================

    return {
        "name": name,
        "birth_date": birth_date,
        "option": option
    }