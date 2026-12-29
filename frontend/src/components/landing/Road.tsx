"use client";

import { useEffect, useRef, useState } from "react";
import TopCar from "@/components/landing/TopCar";
import { clamp, pointAt, ROAD_MARGIN, smooth } from "@/lib/road";
import type { Pair, RoadMap, RoadPoint } from "@/types/components";

const BEND = 20; // écart maximal d'un virage le long du bord
const CORNER = 60; // rayon du virage au début et à la fin d'une traversée
const WAVE = 26; // ondulation d'une traversée ; WAVE + CORNER tient dans la marge des sections (96 px)
const LANE = 10; // distance entre la ligne centrale et le milieu d'une voie
const EXIT = 40; // la voiture disparaît sous le pied de page
// Vitesses en px par image (60 images par seconde)
const CRUISE = 40; // maximum le long du bord
const BOOST = 22; // maximum pendant une traversée : assez lent pour suivre la voiture des yeux
const NITRO_SPEED = 3; // la nitro s'allume au-dessus
const AHEAD = 220; // défilement avant et après une traversée pendant lequel la voiture la parcourt

/**
 * Trace la route à travers les sections. Elle longe la gauche, ou la droite pour les
 * sections `.road-right`, et ne traverse la page qu'entre deux sections, loin des textes.
 */
function trace(zone: HTMLElement): RoadMap {
  const width = zone.clientWidth;
  const height = zone.clientHeight;
  const sections = [...zone.querySelectorAll<HTMLElement>(":scope > section")];
  const sideOf = (section: HTMLElement) =>
    section.classList.contains("road-right") ? width - ROAD_MARGIN : ROAD_MARGIN;

  const crossings = sections.slice(1).flatMap((section, i) => {
    const [from, to] = [sideOf(sections[i]), sideOf(section)];
    return from === to ? [] : [{ y: section.offsetTop, from, to }];
  });

  const line: Pair[] = [];
  // Le long du bord : des virages, qui s'effacent avant une traversée et avant le pied de page.
  function follow(x: number, top: number, bottom: number) {
    const count = Math.max(1, Math.round((bottom - top) / 8));
    for (let i = 0; i < count; i++) {
      const y = top + ((bottom - top) * i) / count;
      const calm = smooth((y - top) / 160) * smooth((bottom - y) / 160);
      line.push([x + BEND * calm * Math.sin(y / 95), y]);
    }
  }

  let top = 0;
  for (const { y, from, to } of crossings) {
    const way = Math.sign(to - from);
    follow(from, top, y - WAVE - CORNER);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * (Math.PI / 2);
      line.push([from + way * CORNER * (1 - Math.cos(a)), y - WAVE - CORNER * (1 - Math.sin(a))]);
    }
    for (let i = 0; i < 120; i++) {
      const t = i / 120;
      line.push([
        from + way * CORNER + (to - from - 2 * way * CORNER) * t,
        y - WAVE * Math.cos(3 * Math.PI * t),
      ]);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * (Math.PI / 2);
      line.push([to - way * CORNER * (1 - Math.sin(a)), y + WAVE + CORNER * (1 - Math.cos(a))]);
    }
    top = y + WAVE + CORNER;
  }
  follow(sections.length ? sideOf(sections[sections.length - 1]) : ROAD_MARGIN, top, height);
  // Un peu plus loin que la dernière section : la voiture sort, celles du pied de page prennent le relais.
  line.push([line[line.length - 1][0], height], [line[line.length - 1][0], height + EXIT]);

  let d = 0;
  const points: RoadPoint[] = line.map(([x, y], i) => {
    const [x0, y0] = line[Math.max(0, i - 1)];
    const [x1, y1] = line[Math.min(line.length - 1, i + 1)];
    const size = Math.hypot(x1 - x0, y1 - y0) || 1;
    d += Math.hypot(x - x0, y - y0);
    return { x, y, nx: -(y1 - y0) / size, ny: (x1 - x0) / size, d };
  });

  return {
    width,
    height,
    points,
    path: `M${line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`,
    crossings: crossings.map(({ y }) => y),
    // Un passage piéton au début de chaque section, après la fin d'une traversée.
    stops: sections.map((section) => distanceAt(points, section.offsetTop + 150)),
  };
}

const distanceAt = (points: RoadPoint[], y: number) => (points.find((p) => p.y >= y) ?? points[points.length - 1]).d;

/** Distance à parcourir quand le milieu de l'écran est à la hauteur `y`. */
function goalAt({ points, crossings, height }: RoadMap, y: number) {
  const near = crossings.find((crossing) => Math.abs(crossing - y) < AHEAD);
  if (near === undefined) return distanceAt(points, Math.min(height + EXIT, Math.max(50, y)));
  // La traversée est longue pour peu de hauteur : on l'étale sur plus de défilement.
  const from = distanceAt(points, near - AHEAD);
  const to = distanceAt(points, near + AHEAD);
  return from + (to - from) * clamp((y - near + AHEAD) / (2 * AHEAD));
}

/** Flammes derrière la voiture, visibles pendant une traversée. */
function Nitro() {
  return (
    <svg viewBox="0 0 44 110" fill="none" className="nitro">
      <defs>
        <linearGradient id="nitro-flame" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".3" stopColor="#5fd8ff" />
          <stop offset="1" stopColor="#1f7bff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="nitro-flames" fill="url(#nitro-flame)">
        <path d="M5 0H19Q21 34 12 104Q3 34 5 0ZM25 0H39Q41 34 32 104Q23 34 25 0Z" />
      </g>
    </svg>
  );
}

/** Traînée de lumière : un ruban qui suit la route et s'élargit de `tail` jusqu'à la voiture. */
function drawTrail(trail: SVGPathElement, light: SVGLinearGradientElement, points: RoadPoint[], tail: number, head: number, lane: number) {
  const left: string[] = [];
  const right: string[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const { x, y, nx, ny } = pointAt(points, tail + ((head - tail) * i) / steps);
    const half = 0.5 + 7 * (i / steps);
    left.push(`${(x + nx * (lane + half)).toFixed(1)} ${(y + ny * (lane + half)).toFixed(1)}`);
    right.unshift(`${(x + nx * (lane - half)).toFixed(1)} ${(y + ny * (lane - half)).toFixed(1)}`);
    if (i === 0 || i === steps) {
      light.setAttribute(i ? "x2" : "x1", x.toFixed(1));
      light.setAttribute(i ? "y2" : "y1", y.toFixed(1));
    }
  }
  trail.setAttribute("d", `M${[...left, ...right].join("L")}Z`);
}

/** Route vue du ciel : elle change de côté entre les sections, et la voiture suit le défilement. */
export default function Road() {
  const box = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const light = useRef<SVGLinearGradientElement>(null);
  const [map, setMap] = useState<RoadMap | null>(null);
  const [passed, setPassed] = useState(0);

  useEffect(() => {
    const zone = box.current?.parentElement;
    if (!zone) return;
    // Suit aussi la hauteur des sections : une question ouverte allonge la page.
    const observer = new ResizeObserver(() => setMap(box.current?.clientHeight ? trace(zone) : null));
    observer.observe(zone);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!map) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = window.scrollY;
    let goal = 0; // distance visée
    let goalTurn = 0; // 0 : avance, 1 : revient
    let turn = 0;
    let travelled = -1; // distance de la voiture
    let tail = 0; // distance du bout de la traînée
    let before = 0; // heure de l'image précédente
    let top = 0; // haut de la route dans l'écran

    function readScroll() {
      if (!map || !box.current) return;
      top = box.current.getBoundingClientRect().top;
      goal = goalAt(map, window.innerHeight / 2 - top);
      if (Math.abs(window.scrollY - last) > 2) {
        goalTurn = window.scrollY < last ? 1 : 0;
        last = window.scrollY;
      }
      if (!frame) {
        before = 0;
        frame = requestAnimationFrame(drive);
      }
    }

    const outside = (d: number) => {
      const y = pointAt(map!.points, d).y + top;
      return y < -40 || y > window.innerHeight + 40;
    };

    // Rapproche la voiture de son but à chaque image : elle reste sur la route.
    function drive(now: number) {
      if (!map) return;
      const time = before ? Math.min(3, (now - before) / 16.7) : 1; // en images à 60 par seconde
      before = now;
      const ease = (pace: number) => (calm.matches ? 1 : 1 - (1 - pace) ** time);
      if (travelled < 0) travelled = tail = goal;

      // Hors de l'écran, elle avance d'un coup jusqu'au bord visible.
      const way = Math.sign(goal - travelled);
      if (outside(travelled)) {
        while (Math.abs(goal - travelled) > 20 && outside(travelled)) travelled += 20 * way;
        tail = travelled;
      }

      const level = Math.abs(pointAt(map.points, travelled).ny); // 0 : verticale, 1 : horizontale
      const limit = calm.matches ? Infinity : (CRUISE + (BOOST - CRUISE) * level) * time;
      const move = way * Math.min(limit, Math.abs(goal - travelled) * ease(0.16));
      travelled += move;
      turn += (goalTurn - turn) * ease(0.16);
      const nitro = !calm.matches && level > 0.85 && Math.abs(move) > NITRO_SPEED * time;
      tail += (travelled - tail) * ease(nitro ? 0.05 : 0.12);

      const done =
        Math.abs(goal - travelled) < 0.5 && Math.abs(goalTurn - turn) < 0.005 && Math.abs(travelled - tail) < 2;
      if (done) {
        travelled = goal;
        turn = goalTurn;
      }
      if (car.current) {
        const { x, y, nx, ny } = pointAt(map.points, travelled);
        const lane = LANE * (1 - 2 * turn); // roule à droite dans les deux sens
        const angle = (Math.atan2(ny, nx) * 180) / Math.PI + 180 * turn;
        car.current.style.transform = `translate(${x + nx * lane}px, ${y + ny * lane}px) translate(-50%, -50%) rotate(${angle}deg)`;
        car.current.toggleAttribute("data-nitro", nitro && !done);
        if (trail.current && light.current) {
          // La traînée naît avec la nitro, puis se résorbe derrière la voiture.
          if (nitro) trail.current.style.opacity = "1";
          else if (done || Math.abs(travelled - tail) < 12) trail.current.style.opacity = "0";
          drawTrail(trail.current, light.current, map.points, tail, travelled, lane);
        }
      }
      setPassed(map.stops.filter((stop) => stop <= travelled + 1).length);
      frame = done ? 0 : requestAnimationFrame(drive);
    }

    readScroll();
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
    };
  }, [map]);

  return (
    <div ref={box} aria-hidden className="road">
      {map && (
        <>
          <svg width={map.width} height={map.height} className="absolute inset-0" fill="none">
            <path d={map.path} stroke="#3a3c43" strokeWidth="50" />
            <path d={map.path} stroke="#fff" strokeWidth="45" />
            <path d={map.path} stroke="#3a3c43" strokeWidth="41" />
            <path d={map.path} stroke="#fff" strokeWidth="2" strokeDasharray="14 13" />
            {map.stops.map((stop, i) => {
              const { x, y, nx, ny } = pointAt(map.points, stop);
              const angle = (Math.atan2(ny, nx) * 180) / Math.PI;
              return (
                <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`}>
                  <path d="M-19 0h38" stroke="#3a3c43" strokeWidth="24" />
                  <path d="M-16 0h36" stroke={i < passed ? "var(--color-flame)" : "#fff"} strokeWidth="20" strokeDasharray="4 4" />
                </g>
              );
            })}
            <defs>
              <linearGradient ref={light} id="trail-light" gradientUnits="userSpaceOnUse">
                <stop stopColor="#2f8bff" stopOpacity="0" />
                <stop offset=".45" stopColor="#4fc8ff" stopOpacity=".6" />
                <stop offset="1" stopColor="#e9fbff" />
              </linearGradient>
            </defs>
            <path ref={trail} fill="url(#trail-light)" style={{ opacity: 0 }} />
          </svg>
          <div ref={car} className="road-car">
            <Nitro />
            <TopCar className="road-car-body" />
          </div>
        </>
      )}
    </div>
  );
}
