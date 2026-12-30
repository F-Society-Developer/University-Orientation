import type { RoadPoint } from "@/types/components";

/** Milieu de la route, compté depuis le bord de la page. */
export const ROAD_MARGIN = 54;
export const ROAD_WIDTH = 58;
/** Distance entre la ligne centrale et le milieu d'une voie. */
export const ROAD_LANE = 13;

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

/** Point de la route après une distance parcourue. */
export function pointAt(points: RoadPoint[], d: number): RoadPoint {
  const i = Math.max(1, points.findIndex((p) => p.d >= d));
  const a = points[i - 1];
  const b = points[i];
  const t = clamp((d - a.d) / (b.d - a.d || 1));
  const mix = (m: number, n: number) => m + (n - m) * t;
  return { x: mix(a.x, b.x), y: mix(a.y, b.y), nx: mix(a.nx, b.nx), ny: mix(a.ny, b.ny), d };
}
