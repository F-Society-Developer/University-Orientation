/** Nom du choix gardé dans le navigateur : "light" ou "dark". */
export const THEME_KEY = "theme";

/**
 * Lancé avant le premier affichage, pour éviter un éclair blanc : reprend le choix
 * du visiteur, ou à défaut le réglage de son appareil (et le suit s'il change).
 */
export const THEME_SCRIPT = `(function () {
  var system = matchMedia("(prefers-color-scheme: dark)");
  function apply() {
    var saved = null;
    try { saved = localStorage.getItem("${THEME_KEY}"); } catch (e) {}
    var known = saved === "light" || saved === "dark";
    document.documentElement.dataset.theme = known ? saved : system.matches ? "dark" : "light";
  }
  apply();
  system.addEventListener("change", apply);
  addEventListener("storage", apply);
})()`;
