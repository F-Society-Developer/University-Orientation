<<<<<<< HEAD
export const SITE_NAME = "Fast and Curious";

export const CREDITS = "f-society - 2026 - Tous droits réservés";

// Estimation sans compte.
export const ESTIMATE_PATH = "/estimer";
=======
export const SITE_NAME = "Prix d'occase";
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda

// Pages de la partie client.
export const LOGIN_PATH = "/connexion";
export const REGISTER_PATH = "/inscription";
<<<<<<< HEAD
export const HISTORY_PATH = "/historique";

// Liens du menu et du pied de page : adresse, puis libellé.
export const SECTION_LINKS = [
  ["/#essai", "Essayer"],
  ["/#etapes", "Comment ça marche"],
  ["/#fiabilite", "Fiabilité"],
  ["/#questions", "Questions"],
];

export const LEGAL_LINKS = [
  ["/mentions-legales", "Mentions légales"],
  ["/confidentialite", "Confidentialité"],
  ["/conditions", "Conditions d'utilisation"],
];
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda

/** 584840 -> "584 840", identique côté serveur et navigateur. */
export function formatNumber(value: number) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
}
