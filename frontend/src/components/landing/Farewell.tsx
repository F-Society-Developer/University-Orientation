"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { bend } from "@/components/landing/Road";
import TopCar from "@/components/landing/TopCar";
import type { Pair, RoadPoint, SceneSize } from "@/types/components";

const DURATION = 9000;
const RAIL_LEFT = 6; // même marge que .road-rail
const SAMPLES = 60;

// Arbres : position en part de la scène, rayon en px. Aucun sous la route, où sont les liens.
const TREES: [number, number, number][] = [
  [0.36, 0.41, 20], [0.395, 0.445, 13], [0.88, 0.54, 26], [0.925, 0.59, 17], [0.045, 0.72, 20],
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

/** Échantillonne des courbes de Bézier enchaînées : position, normale, distance parcourue. */
function sample(start: Pair, curves: [Pair, Pair, Pair][]): RoadPoint[] {
  const points: RoadPoint[] = [];
  let [x0, y0] = start;
  let d = 0;
  for (const [[x1, y1], [x2, y2], [x3, y3]] of curves) {
    for (let i = points.length ? 1 : 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES;
      const u = 1 - t;
      const mix = (a: number, b: number, c: number, e: number) =>
        u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * e;
      const slope = (a: number, b: number, c: number, e: number) =>
        u * u * (b - a) + 2 * u * t * (c - b) + t * t * (e - c);
      const x = mix(x0, x1, x2, x3);
      const y = mix(y0, y1, y2, y3);
      const dx = slope(x0, x1, x2, x3);
      const dy = slope(y0, y1, y2, y3);
      const size = Math.hypot(dx, dy) || 1;
      const before = points.at(-1);
      if (before) d += Math.hypot(x - before.x, y - before.y);
      points.push({ x, y, nx: -dy / size, ny: dx / size, d });
    }
    [x0, y0] = [x3, y3];
  }
  return points;
}

function pointAt(points: RoadPoint[], d: number): RoadPoint {
  const i = Math.max(1, points.findIndex((p) => p.d >= d));
  const a = points[i - 1];
  const b = points[i];
  const t = clamp((d - a.d) / (b.d - a.d || 1));
  const mix = (m: number, n: number) => m + (n - m) * t;
  return { x: mix(a.x, b.x), y: mix(a.y, b.y), nx: mix(a.nx, b.nx), ny: mix(a.ny, b.ny), d };
}

const pair = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** `gap` : place laissée libre entre le titre et les liens (sur téléphone, la route s'y loge). */
function layout({ width, height, gap }: SceneSize) {
  const wide = width >= 768;
  const w = (v: number) => v * width;
  const h = (v: number) => v * height;
  // Hauteurs : route commune, branche du haut, branche du bas.
  const inGap = (share: number) => (gap.top + share * gap.height) / height;
  const [mid, up, down] = wide ? [0.56, 0.37, 0.77] : [inGap(0.5), inGap(0.16), inGap(0.84)];

  // Sur grand écran, la route prolonge exactement celle de la timeline.
  const rail = bend(1, height);
  const x = RAIL_LEFT + rail.x;
  const lean = -Math.tan((rail.tilt * Math.PI) / 180);
  const fork: Pair = [w(wide ? 0.46 : 0.34), h(mid)];
  const start: Pair = wide ? [x - lean * 40, -40] : [-40, h(mid)];
  const trunk: [Pair, Pair, Pair][] = wide
    ? [
        [[x + lean * h(0.35), h(0.35)], [w(0.06), h(mid)], [w(0.23), h(mid)]],
        [[w(0.3), h(mid)], [w(0.38), h(mid)], fork],
      ]
    : [[[w(0.08), h(mid)], [w(0.2), h(mid)], fork]];
  const branch = (y: number): [Pair, Pair, Pair] => [
    [w(0.64), h(mid)],
    [w(0.72), h(y)],
    [width + 60, h(y)],
  ];

  const routes = [sample(start, [...trunk, branch(up)]), sample(start, [...trunk, branch(down)])];
  const forkAt = routes[0][trunk.length * SAMPLES].d;
  const [from, to] = wide ? [50, 96] : [60, 60];
  /** Largeur de la route : elle s'élargit, comme si la caméra descendait. */
  const breadth = (d: number) => from + (to - from) * smooth(d / (forkAt * 0.8));

  const ribbon = (points: RoadPoint[], part: number) => {
    const side = (sign: number) =>
      points.map((p) => {
        const r = (sign * part * breadth(p.d)) / 2;
        return pair(p.x + p.nx * r, p.y + p.ny * r);
      });
    return `M${[...side(1), ...side(-1).reverse()].join("L")}Z`;
  };
  const line = (points: RoadPoint[]) => `M${points.map((p) => pair(p.x, p.y)).join("L")}`;

  // Les pointillés reprennent une fois les deux branches bien séparées.
  const apart = forkAt + (routes[0].at(-1)!.d - forkAt) * 0.42;
  return {
    wide,
    routes,
    forkAt,
    breadth,
    layers: [1, 0.91, 0.84].map((part) => routes.map((points) => ribbon(points, part))),
    dashes: [
      line(routes[0].filter((p) => p.d <= forkAt)),
      ...routes.map((points) => line(points.filter((p) => p.d >= apart))),
    ],
    // Distance où chaque voiture s'arrête, encore visible à l'écran.
    stops: routes.map((points) => {
      const end = points.find((p) => p.x >= w(wide ? 0.9 : 0.86));
      return (end ?? points.at(-1)!).d;
    }),
  };
}

const COLORS = ["#3a3c43", "#fff", "#3a3c43"];

/** Deux voitures roulent côte à côte, puis chacune prend sa route. */
export default function Farewell() {
  const scene = useRef<HTMLDivElement>(null);
  const gap = useRef<HTMLDivElement>(null);
  const first = useRef<SVGSVGElement>(null);
  const second = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<SceneSize>({ width: 1366, height: 768, gap: { top: 250, height: 300 } });
  const map = useMemo(() => layout(size), [size]);

  useEffect(() => {
    const box = scene.current;
    const free = gap.current;
    if (!box || !free) return;
    const observer = new ResizeObserver(() =>
      setSize({
        width: box.clientWidth,
        height: box.clientHeight,
        gap: { top: free.offsetTop, height: free.offsetHeight },
      }),
    );
    observer.observe(box);
    observer.observe(free);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const free = gap.current;
    if (!free) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const average = (map.stops[0] + map.stops[1]) / 2;
    let frame = 0;
    let begin = 0;

    function place(progress: number) {
      // Départ lancé, puis freinage en douceur.
      const travelled = average * (1 - (1 - progress) ** 1.5);
      const split = smooth((travelled - map.forkAt) / (average - map.forkAt));
      [first, second].forEach((car, i) => {
        if (!car.current) return;
        const d = travelled + (map.stops[i] - average) * split;
        const p = pointAt(map.routes[i], d);
        const road = map.breadth(d);
        // Côte à côte au départ ; après la séparation, chacune roule à droite.
        const side = i ? 1 : -1 + 2 * smooth(split * 1.6);
        const lane = side * road * 0.21;
        const angle = (Math.atan2(p.ny, p.nx) * 180) / Math.PI;
        const style = car.current.style;
        style.visibility = "visible";
        style.transform = `translate(${p.x + p.nx * lane}px, ${p.y + p.ny * lane}px) translate(-50%, -50%) rotate(${angle}deg) scale(${(road * 0.36) / 44})`;
      });
    }

    function drive(now: number) {
      begin ||= now;
      const progress = clamp((now - begin) / DURATION);
      place(progress);
      frame = progress < 1 ? requestAnimationFrame(drive) : 0;
    }

    if (calm) {
      place(1);
      return;
    }

    let played = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.7 && !played) {
          played = true;
          begin = 0;
          frame = requestAnimationFrame(drive);
        } else if (!entry.isIntersecting && played) {
          // Rejouée à la prochaine visite du pied de page.
          played = false;
          cancelAnimationFrame(frame);
        }
      },
      { threshold: [0, 0.7] },
    );
    observer.observe(free);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [map, first, second]);

  return (
    <>
      <div ref={scene} className="farewell-scene" aria-hidden>
        <svg width={size.width} height={size.height} className="absolute inset-0">
          {map.wide &&
            TREES.map(([x, y, r]) => (
              <g key={`${x}-${y}`} transform={`translate(${(x * size.width).toFixed(1)} ${(y * size.height).toFixed(1)})`}>
                <path d={`M0 ${-r}L${-r * 3} ${r * 0.4}A${r} ${r} 0 0 0 ${-r * 2.4} ${r * 2.2}L${r * 0.6} ${r * 0.8}Z`} fill="#000" opacity=".13" />
                <circle r={r} fill="#a84300" />
                <circle cx={r * 0.25} cy={-r * 0.25} r={r * 0.62} fill="#c95200" />
              </g>
            ))}
          {map.layers.map((layer, i) =>
            layer.map((d, k) => <path key={`${i}-${k}`} d={d} fill={COLORS[i]} />),
          )}
          {map.dashes.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="20 18" />
          ))}
        </svg>
        <TopCar ref={first} className="farewell-car" color="#fff" />
        <TopCar ref={second} className="farewell-car" />
      </div>
      <div ref={gap} className="farewell-gap" aria-hidden />
    </>
  );
}
