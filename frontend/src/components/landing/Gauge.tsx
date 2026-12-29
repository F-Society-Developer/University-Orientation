"use client";

import { useState, type PointerEvent } from "react";
import Odometer from "@/components/landing/Odometer";

const START = -135; // angle du minimum, 0 = vers le haut
const SWEEP = 270;

type Props = {
  id: string;
  label: string;
  unit: string;
  /** Graduation complète du cadran. */
  scale: { min: number; max: number; major: number; minor: number };
  /** Valeurs réellement disponibles. */
  min: number;
  max: number;
  step: number;
  /** Précision de la saisie au clavier dans le compteur (par défaut : step). */
  typedStep?: number;
  value: number;
  digits: number;
  valueText: string;
  formatTick: (value: number) => string;
  onChange: (value: number) => void;
};

/** Point du cadran, arrondi pour être identique côté serveur et navigateur. */
function point(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return [
    (150 + radius * Math.sin(rad)).toFixed(2),
    (150 - radius * Math.cos(rad)).toFixed(2),
  ];
}

function arc(from: number, to: number, radius: number) {
  const [x1, y1] = point(from, radius);
  const [x2, y2] = point(to, radius);
  return `M${x1} ${y1}A${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

export default function Gauge(props: Props) {
  const { id, label, unit, scale, min, max, step, value, onChange } = props;
  const [draft, setDraft] = useState<string | null>(null); // saisie en cours
  const angleOf = (v: number) => START + ((v - scale.min) / (scale.max - scale.min)) * SWEEP;

  const ticks: number[] = [];
  for (let v = scale.min; v <= scale.max; v += scale.minor) ticks.push(v);

  // Cliquer ou glisser sur le cadran déplace l'aiguille.
  function aim(event: PointerEvent<SVGSVGElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2;
    const dy = event.clientY - box.top - box.height / 2;
    const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
    const raw = scale.min + ((angle - START) / SWEEP) * (scale.max - scale.min);
    onChange(nearest(raw, step));
  }

  /** Valeur permise la plus proche. */
  function nearest(raw: number, by: number) {
    const stepped = min + Math.round((raw - min) / by) * by;
    return Math.min(max, Math.max(min, stepped));
  }

  function commit() {
    if (draft) onChange(nearest(Number(draft), props.typedStep ?? step));
    setDraft(null);
  }

  return (
    <div className="mx-auto w-full max-w-[330px]">
      <div className="relative">
        <svg
          viewBox="0 0 300 300"
          aria-hidden
          className="block w-full cursor-pointer touch-pan-y select-none"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            aim(event);
          }}
          onPointerMove={aim}
        >
          <circle cx="150" cy="150" r="148" fill="#3a3c43" />
          <circle cx="150" cy="150" r="142" fill="#0c0d0f" />
          <path d={arc(START, START + SWEEP, 130)} fill="none" stroke="#2b2d33" strokeWidth="8" />
          <path d={arc(START, angleOf(value), 130)} fill="none" stroke="var(--color-flame)" strokeWidth="8" />

          {ticks.map((v) => {
            const major = (v - scale.min) % scale.major === 0;
            const [x1, y1] = point(angleOf(v), 120);
            const [x2, y2] = point(angleOf(v), major ? 104 : 112);
            const [tx, ty] = point(angleOf(v), 86);
            const usable = v >= min && v <= max;
            return (
              <g key={v} opacity={usable ? 1 : 0.4}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={major ? 3.5 : 1.5} />
                {major && (
                  <text x={tx} y={ty} dy="7" textAnchor="middle" fontSize="20" fontWeight="600" fill="#fff" className="font-display">
                    {props.formatTick(v)}
                  </text>
                )}
              </g>
            );
          })}

          <text x="150" y="112" textAnchor="middle" fontSize="15" fill="#b9bcc4">
            {unit}
          </text>

          <g className="needle" style={{ transform: `rotate(${angleOf(value).toFixed(2)}deg)` }}>
            <path d="M146 172L148.6 34Q150 30 151.4 34L154 172Z" fill="var(--color-flame)" />
          </g>
          <circle cx="150" cy="150" r="17" fill="#2b2d33" />
          <circle cx="150" cy="150" r="7" fill="#0c0d0f" />
        </svg>
        <div className="pointer-events-none absolute inset-x-0 top-[76.5%] flex justify-center">
          <div className="pointer-events-auto relative">
            <Odometer value={value} digits={props.digits} />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={`${label}, saisie au clavier`}
              className="odometer-input"
              value={draft ?? String(value)}
              onFocus={(event) => {
                setDraft(String(value));
                event.currentTarget.select();
              }}
              onChange={(event) => setDraft(event.target.value.replace(/\D/g, "").slice(0, props.digits))}
              onBlur={commit}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault(); // valide le compteur, pas le formulaire
                  event.currentTarget.blur();
                } else if (event.key === "Escape") {
                  setDraft(String(value));
                }
              }}
            />
          </div>
        </div>
      </div>

      <label htmlFor={id} className="mt-3 block text-center font-display text-xl font-bold">
        {label}
      </label>
      <input
        id={id}
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={props.valueText}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
