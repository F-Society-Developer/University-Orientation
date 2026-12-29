"use client";

import { useEffect, useRef, useState } from "react";

const STOPS = [
  ["essai", "Essayer"],
  ["etapes", "Étapes"],
  ["facteurs", "Facteurs"],
  ["fiabilite", "Fiabilité"],
  ["questions", "Questions"],
];

const WIDTH = 96; // largeur réservée à la route, en px
const BEND = 22; // écart maximal d'un virage par rapport au centre
const LANE = 10; // distance entre la ligne centrale et le milieu d'une voie

// Position d'un arrêt, en part de la hauteur. La fin de la page est à 94 %.
const at = (step: number) => 0.1 + (step / STOPS.length) * 0.84;

/** Tracé de la route : position horizontale et inclinaison (degrés) à une hauteur donnée. */
function bend(share: number, height: number) {
  const curve = (t: number) =>
    WIDTH / 2 + BEND * (0.78 * Math.sin(15 * t + 0.4) + 0.22 * Math.sin(31 * t + 2));
  const slope = (curve(share + 0.001) - curve(share - 0.001)) / (0.002 * height);
  return { x: curve(share), tilt: (-Math.atan(slope) * 180) / Math.PI };
}

function roadPath(height: number) {
  const points = Array.from({ length: 121 }, (_, i) => {
    const share = i / 120;
    return `${bend(share, height).x.toFixed(1)} ${(share * height).toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}

/** Route vue du ciel : la voiture suit les virages avec le défilement. */
export default function Road() {
  const road = useRef<HTMLDivElement>(null);
  const car = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState(0);
  const [height, setHeight] = useState(800);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = window.scrollY;
    let goal = 0; // étape visée
    let step = 0; // étape affichée
    let goalTurn = 0; // 0 : descend, 1 : remonte
    let turn = 0;

    function readScroll() {
      const middle = window.innerHeight / 2;
      const pageEnd = document.documentElement.scrollHeight - window.scrollY - middle;
      let current = 0;
      goal = 0;
      STOPS.forEach(([id], i) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        if (!box || box.top > middle) return;
        const bottom = i === STOPS.length - 1 ? Math.min(box.bottom, pageEnd) : box.bottom;
        goal = i + Math.min(1, (middle - box.top) / Math.max(1, bottom - box.top));
        current = i;
      });
      if (Math.abs(window.scrollY - last) > 2) {
        goalTurn = window.scrollY < last ? 1 : 0;
        last = window.scrollY;
      }
      setActive(current);
      if (!frame) frame = requestAnimationFrame(drive);
    }

    // Rapproche la voiture de son but à chaque image : elle reste sur la route.
    function drive() {
      const pace = calm.matches ? 1 : 0.16;
      step += (goal - step) * pace;
      turn += (goalTurn - turn) * pace;
      const done = Math.abs(goal - step) < 0.001 && Math.abs(goalTurn - turn) < 0.005;
      if (done) {
        step = goal;
        turn = goalTurn;
      }

      const total = road.current?.clientHeight ?? 0;
      if (total && car.current) {
        const { x, tilt } = bend(at(step), total);
        const rad = (tilt * Math.PI) / 180;
        const lane = LANE * (1 - 2 * turn); // roule à droite dans les deux sens
        const left = x - lane * Math.cos(rad);
        const top = at(step) * total - lane * Math.sin(rad);
        car.current.style.transform = `translate(${left}px, ${top}px) translate(-50%, -50%) rotate(${180 + 180 * turn + tilt}deg)`;
      }
      frame = done ? 0 : requestAnimationFrame(drive);
    }

    function resize() {
      if (road.current?.clientHeight) setHeight(road.current.clientHeight);
      readScroll();
    }

    resize();
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const path = roadPath(height);

  return (
    <nav aria-label="Progression dans la page" className="road-rail">
      <div ref={road} className="road">
        <svg width={WIDTH} height={height} aria-hidden className="absolute inset-0" fill="none">
          <path d={path} stroke="#3a3c43" strokeWidth="50" />
          <path d={path} stroke="#fff" strokeWidth="45" />
          <path d={path} stroke="#3a3c43" strokeWidth="41" />
          <path d={path} stroke="#fff" strokeWidth="2" strokeDasharray="14 13" />
        </svg>
        {STOPS.map(([id, label], i) => {
          const { x, tilt } = bend(at(i), height);
          return (
            <a
              key={id}
              href={`#${id}`}
              className="road-stop"
              style={{ left: `${x.toFixed(1)}px`, top: `${(at(i) * 100).toFixed(1)}%` }}
              aria-current={i === active ? "location" : undefined}
            >
              <span className="road-crossing" style={{ rotate: `${tilt.toFixed(1)}deg` }} />
              <span className="road-sign">{label}</span>
            </a>
          );
        })}
        <svg ref={car} viewBox="0 0 44 88" aria-hidden className="road-car">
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
