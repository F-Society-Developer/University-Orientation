import { useEffect, type RefObject } from "react";
import { clamp } from "@/lib/road";
import type { ScrollScene } from "@/types/components";

/**
 * Joue une scène pendant que le hero est épinglé : 0 en haut de la page, 1 quand la
 * section suivante est en place. `create` doit rester la même fonction d'un rendu à l'autre.
 */
export function useScrollScene(stage: RefObject<HTMLElement | null>, create: (stage: HTMLElement) => ScrollScene) {
  useEffect(() => {
    const box = stage.current;
    if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scene = create(box);
    let frame = 0;
    let before = 0; // heure de l'image précédente
    let shown = -1; // avancement affiché, qui rattrape doucement le défilement

    function play(now: number) {
      const end = box!.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      const goal = clamp(window.scrollY / end);
      const time = before ? Math.min(3, (now - before) / 16.7) : 1; // en images à 60 par seconde
      before = now;
      if (shown < 0) shown = goal;
      shown += (goal - shown) * (1 - 0.82 ** time);
      const done = Math.abs(goal - shown) < 0.0005;
      if (done) shown = goal;
      scene.draw(shown);
      frame = done ? 0 : requestAnimationFrame(play);
    }

    function readScroll() {
      if (frame) return;
      before = 0;
      frame = requestAnimationFrame(play);
    }

    function resize() {
      scene.measure();
      readScroll();
    }

    // Prévient aussi au premier affichage et quand la police change la taille du titre.
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    document.fonts.ready.then(resize);
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", resize);
    };
  }, [stage, create]);
}
