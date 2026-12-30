import { clamp } from "@/lib/road";
import type { Pair } from "@/types/components";

// Grille en H, dans le repère du dessin (200 x 200) : 1 et 3 en haut, 2 et 4 en bas.
export const COLUMNS: Pair = [66, 134];
export const ROWS: Pair = [58, 150];
export const NEUTRAL = 104;
/** Le pommeau est vu un peu au-dessus de la fente où passe le levier. */
export const KNOB_LIFT = 20;

export const gearPoint = (gear: number): Pair => [COLUMNS[gear >> 1], ROWS[gear % 2]];

/** Vitesse la plus proche d'un point de la grille. */
export const gearAt = ([x, y]: Pair) => (x < 100 ? 0 : 2) + (y < NEUTRAL ? 0 : 1);

/** Point de la grille le plus proche du pointeur : dans une colonne, ou le long du point mort. */
export function nearestSlot([x, y]: Pair): Pair {
  const across = Math.abs(y - NEUTRAL) < 14;
  if (across) return [COLUMNS[0] + clamp((x - COLUMNS[0]) / (COLUMNS[1] - COLUMNS[0])) * (COLUMNS[1] - COLUMNS[0]), NEUTRAL];
  return [COLUMNS[x < 100 ? 0 : 1], Math.min(ROWS[1], Math.max(ROWS[0], y))];
}

const toward = (from: number, to: number, by: number) => from + Math.sign(to - from) * Math.min(by, Math.abs(to - from));

/** Avance de `by` vers le but en suivant les fentes : point mort, côté, puis vitesse. */
export function shift([x, y]: Pair, goal: Pair, by: number): Pair {
  if (x === goal[0]) return [x, toward(y, goal[1], by)];
  if (y !== NEUTRAL) return [x, toward(y, NEUTRAL, by)];
  return [toward(x, goal[0], by), y];
}
