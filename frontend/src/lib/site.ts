export const SITE_NAME = "Fast and Curious";

export const CREDITS = "f-society - 2026 - Tous droits réservés";

// Estimation sans compte.
export const ESTIMATE_PATH = "/estimer";

// Pages de la partie client.
export const LOGIN_PATH = "/connexion";
export const REGISTER_PATH = "/inscription";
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

/** 584840 -> "584 840", identique côté serveur et navigateur. */
export function formatNumber(value: number) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
}
