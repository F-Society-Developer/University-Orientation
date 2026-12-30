"use client";

import { useEffect } from "react";

const HIDDEN: Record<string, Keyframe> = {
  rise: { opacity: 0, transform: "translateY(32px)" },
  wipe: { clipPath: "inset(-20% 100% -20% 0)" },
  grow: { transform: "scaleX(0)", transformOrigin: "left" },
};

const SHOWN: Record<string, Keyframe> = {
  rise: { opacity: 1, transform: "none" },
  wipe: { clipPath: "inset(-20% 0% -20% 0)" },
  grow: { transform: "scaleX(1)", transformOrigin: "left" },
};

/**
 * Anime les éléments `data-reveal="rise | wipe | grow"` quand ils entrent dans l'écran.
 * Ils ne sont cachés que par ce script : sans JavaScript, tout reste visible.
 */
export default function Reveals() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const waiting = new Map<Element, Animation>();
    const seen = new WeakSet<Element>();

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          if (!seen.has(target)) {
            seen.add(target);
            // Déjà à l'écran à l'arrivée : le cacher maintenant ferait un clignotement.
            if (boundingClientRect.top < window.innerHeight) {
              observer.unobserve(target);
              continue;
            }
            // L'attente ne joue que sur l'opacité : un élément rogné ou réduit
            // à zéro ne serait jamais vu comme entrant dans l'écran.
            const hold = target.animate({ opacity: [0, 0] }, 1);
            hold.pause();
            waiting.set(target, hold);
          } else if (isIntersecting) {
            // Ceux qui entrent ensemble partent l'un après l'autre.
            const kind = (target as HTMLElement).dataset.reveal || "rise";
            target.animate([HIDDEN[kind], SHOWN[kind]], {
              duration: 700,
              delay: Math.min(order++, 6) * 80,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
              fill: "backwards",
            });
            waiting.get(target)?.cancel();
            waiting.delete(target);
            observer.unobserve(target);
          }
        }
      },
      { threshold: 0.15 },
    );
    document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));

    // À l'impression, tout doit être visible.
    function showAll() {
      observer.disconnect();
      waiting.forEach((animation) => animation.cancel());
      waiting.clear();
    }
    window.addEventListener("beforeprint", showAll);
    return () => {
      window.removeEventListener("beforeprint", showAll);
      showAll();
    };
  }, []);

  return null;
}
