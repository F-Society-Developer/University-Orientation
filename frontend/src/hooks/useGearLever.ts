import { useEffect, useRef, useState, type PointerEvent } from "react";
import { gearAt, gearPoint, KNOB_LIFT, NEUTRAL, nearestSlot, shift } from "@/lib/gearbox";
import type { Pair } from "@/types/components";

const SPEED = 8; // unités du dessin par image, à 60 images par seconde
const GRIP = 30; // distance au pommeau pour le saisir

/** Déplace le levier vers la vitesse `gear`, ou sous le pointeur qui le tire. */
export function useGearLever(gear: number, onChange: (gear: number) => void) {
  const lever = useRef<SVGGElement>(null);
  const place = useRef<Pair>(gearPoint(gear));
  const goal = useRef<Pair>(gearPoint(gear));
  const grip = useRef<Pair | null>(null); // écart entre le pointeur et le levier, pendant qu'on le tire
  const frame = useRef(0);
  const [neutral, setNeutral] = useState(false);

  function run() {
    if (frame.current) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let before = 0;
    function step(now: number) {
      const time = before ? Math.min(3, (now - before) / 16.7) : 1;
      before = now;
      place.current = calm ? goal.current : shift(place.current, goal.current, SPEED * time);
      const [x, y] = place.current;
      lever.current?.setAttribute("transform", `translate(${x} ${y})`);
      setNeutral(Math.abs(y - NEUTRAL) < 24);
      const done = x === goal.current[0] && y === goal.current[1];
      frame.current = done ? 0 : requestAnimationFrame(step);
    }
    frame.current = requestAnimationFrame(step);
  }

  function goTo(point: Pair) {
    goal.current = point;
    run();
  }

  useEffect(() => {
    if (!grip.current) goTo(gearPoint(gear));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- goTo n'utilise que des refs
  }, [gear]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  /** Position du pointeur dans le repère du dessin. */
  function pointer(event: PointerEvent<SVGSVGElement>): Pair {
    const box = event.currentTarget.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * 200, ((event.clientY - box.top) / box.height) * 200];
  }

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return;
    const [x, y] = pointer(event);
    const [atX, atY] = place.current;
    // Ailleurs que sur le pommeau, un clic choisit la vitesse la plus proche.
    const held = Math.hypot(x - atX, y - atY + KNOB_LIFT) < GRIP;
    if (!held) return onChange(gearAt([x, y]));
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = [x - atX, y - atY];
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!grip.current) return;
    const [x, y] = pointer(event);
    goTo(nearestSlot([x - grip.current[0], y - grip.current[1]]));
  }

  function onPointerUp() {
    if (!grip.current) return;
    grip.current = null;
    const chosen = gearAt(goal.current);
    goTo(gearPoint(chosen));
    onChange(chosen);
  }

  function onPointerCancel() {
    if (!grip.current) return;
    grip.current = null;
    goTo(gearPoint(gear));
  }

  return { lever, neutral, handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel } };
}
