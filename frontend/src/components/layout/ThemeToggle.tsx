"use client";

import { THEME_KEY } from "@/lib/theme";

function toggle() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Stockage refusé par le navigateur : le choix vaut pour cette page seulement.
  }
}

/** Passe du mode clair au mode sombre. Le CSS choisit l'icône, sans attendre React. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Changer entre mode clair et mode sombre"
      title="Mode clair ou sombre"
      className={`grid size-11 flex-none cursor-pointer place-items-center rounded-[5px] hover:text-flame ${className}`}
    >
      <svg viewBox="0 0 24 24" width="24" aria-hidden className="dark:hidden">
        <path d="M20.5 14.5A9 9 0 0 1 9.5 3.5A9 9 0 1 0 20.5 14.5Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" width="24" aria-hidden className="hidden dark:block" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="12" cy="12" r="4.6" fill="currentColor" stroke="none" />
        <path d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8" />
      </svg>
    </button>
  );
}
