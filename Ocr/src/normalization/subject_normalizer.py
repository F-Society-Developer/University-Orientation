# ============================================================
# NORMALISATION DES MATIÈRES
# ============================================================

SUBJECT_ALIASES = {

    # --------------------------------------------------------
    # Education physique
    # --------------------------------------------------------

    "Education Physique et Sp": "Education Physique et Sportive",

    "Education Physique et Sportive":
        "Education Physique et Sportive",

    "Théorique Education Physique et Sportive":
        "Théorique Education Physique et Sportive",


    # --------------------------------------------------------
    # Sciences économiques
    # --------------------------------------------------------

    "Sciences Economiques et Social":
        "Sciences Economiques et Sociales",

    "Sciences Economiques et Sociales":
        "Sciences Economiques et Sociales",


    # --------------------------------------------------------
    # Variantes possibles
    # --------------------------------------------------------

    "Mathematiques Generales":
        "Mathématiques Générales",

    "Mathématiques Générales":
        "Mathématiques Générales",

    "Sciences Naturelles":
        "Sciences Naturelles",

    "Sciences Physiques":
        "Sciences Physiques",

    "Histoire Geographie":
        "Histoire-Géographie",

    "Histoire-Géographie":
        "Histoire-Géographie",

    "Education Physique":
        "Education Physique et Sportive"
}


def normalize_subject_name(name):

    if not name:
        return None

    name = name.strip()

    return SUBJECT_ALIASES.get(
        name,
        name
    )