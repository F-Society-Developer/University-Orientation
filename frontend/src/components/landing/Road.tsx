"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const STOPS = [
  ["essai", "Essayer"],
  ["etapes", "Étapes"],
  ["facteurs", "Facteurs"],
  ["fiabilite", "Fiabilité"],
  ["questions", "Questions"],
];

// Position d'un arrêt sur la route, en % de sa hauteur. La fin de la page est à 94 %.
const at = (step: number) => 10 + (step / STOPS.length) * 84;

/** Route vue du ciel : la voiture avance avec le défilement, un passage piéton par section. */
export default function Road() {
  const road = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    let last = window.scrollY;

    function update() {
      frame = 0;
      const middle = window.innerHeight / 2;
      const pageEnd = document.documentElement.scrollHeight - window.scrollY - middle;
      const boxes = STOPS.map(([id]) => document.getElementById(id)?.getBoundingClientRect());

      let step = 0;
      let current = 0;
      boxes.forEach((box, i) => {
        if (!box || box.top > middle) return;
        const bottom = i === boxes.length - 1 ? Math.min(box.bottom, pageEnd) : box.bottom;
        step = i + Math.min(1, (middle - box.top) / Math.max(1, bottom - box.top));
        current = i;
      });

      road.current?.style.setProperty("--car-y", `${at(step)}%`);
      // La voiture fait demi-tour et change de voie quand on remonte.
      if (Math.abs(window.scrollY - last) > 2) {
        road.current?.setAttribute("data-up", String(window.scrollY < last));
        last = window.scrollY;
      }
      setActive(current);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <nav aria-label="Progression dans la page" className="road-rail">
      <div ref={road} className="road" style={{ "--car-y": `${at(0)}%` } as CSSProperties}>
        {STOPS.map(([id, label], i) => (
          <a
            key={id}
            href={`#${id}`}
            className="road-stop"
            style={{ top: `${at(i)}%` }}
            aria-current={i === active ? "location" : undefined}
          >
            <span className="road-sign">{label}</span>
          </a>
        ))}
        <svg viewBox="0 0 44 88" aria-hidden className="road-car">
          <path d="M7 14h-3v13h3zM40 14h-3v13h3zM7 60h-3v15h3zM40 60h-3v15h3z" fill="#0c0d0f" />
          <path d="M22 2Q35 2 37 12L38 30Q36 40 38 54L39 74Q38 84 30 85H14Q6 84 5 74L6 54Q8 40 6 30L7 12Q9 2 22 2Z" fill="var(--color-flame)" />
          <path d="M6 34L1 37L6 39ZM38 34L43 37L38 39Z" fill="var(--color-flame)" />
          <path d="M9 9Q12 5 16 5L13 12ZM35 9Q32 5 28 5L31 12Z" fill="#fff6d6" />
          <path d="M15 16L18 27M29 16L26 27" stroke="#8f3a00" strokeWidth="2" />
          <path d="M10 36Q22 28 34 36L31 45Q22 41 13 45Z" fill="#13242f" />
          <path d="M13 47Q22 44 31 47V62Q22 65 13 62Z" fill="#17181c" />
          <path d="M13 65Q22 68 31 65L33 72Q22 76 11 72Z" fill="#13242f" />
          <path d="M4 79H40V84H4Z" fill="#17181c" />
        </svg>
      </div>
    </nav>
  );
}
