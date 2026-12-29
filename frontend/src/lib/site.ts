export const SITE_NAME = "Fast and Curious";

// Estimation sans compte.
export const ESTIMATE_PATH = "/estimer";

// Pages de la partie client.
export const LOGIN_PATH = "/connexion";
export const REGISTER_PATH = "/inscription";
export const HISTORY_PATH = "/historique";

/** 584840 -> "584 840", identique côté serveur et navigateur. */
export function formatNumber(value: number) {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
}
