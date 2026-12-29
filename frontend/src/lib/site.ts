<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
export const SITE_NAME = "Fast and Curious";

export const CREDITS = "f-society - 2026 - Tous droits réservés";

// Estimation sans compte.
export const ESTIMATE_PATH = "/estimer";
<<<<<<< HEAD
=======
export const SITE_NAME = "Prix d'occase";
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13

// Pages de la partie client.
export const LOGIN_PATH = "/connexion";
export const REGISTER_PATH = "/inscription";
<<<<<<< HEAD
<<<<<<< HEAD
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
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
<<<<<<< HEAD
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13

/** 584840 -> "584 840", identique côté serveur et navigateur. */
export function formatNumber(value: number) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
}
