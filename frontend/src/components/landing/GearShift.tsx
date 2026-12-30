"use client";

import { useState } from "react";
import { useGearLever } from "@/hooks/useGearLever";
import { COLUMNS, gearPoint, KNOB_LIFT, NEUTRAL, ROWS } from "@/lib/gearbox";
import type { GearShiftProps } from "@/types/components";

const SLOTS = `M${COLUMNS[0]} ${ROWS[0]}V${ROWS[1]}M${COLUMNS[1]} ${ROWS[0]}V${ROWS[1]}M${COLUMNS[0]} ${NEUTRAL}H${COLUMNS[1]}`;
const SCREWS = [14, 186].flatMap((x) => [14, 186].map((y) => [x, y]));

/** Boîte manuelle à quatre vitesses : chaque vitesse choisit une option. */
export default function GearShift({ legend, name, options, value, onChange }: GearShiftProps) {
  const { lever, neutral, handlers } = useGearLever(value, onChange);
  const [start] = useState(() => gearPoint(value).join(" ")); // ensuite, le levier est déplacé par le hook

  const choice = (gear: number) => (
    <label key={gear} className="btn btn-ghost cursor-pointer px-3 text-center leading-tight max-sm:whitespace-normal sm:px-5">
      <input
        type="radio"
        name={name}
        className="sr-only"
        checked={gear === value}
        onChange={() => onChange(gear)}
      />
      {options[gear]}
    </label>
  );

  return (
    <fieldset data-reveal="rise" className="mt-6">
      <legend className="sr-only">{legend}</legend>
      <div className="mx-auto grid max-w-[560px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2.5 sm:gap-6">
        <div className="flex flex-col items-end justify-around gap-2">{[0, 1].map(choice)}</div>
        <svg viewBox="0 0 200 200" aria-hidden className="gearbox" {...handlers}>
          <defs>
            <linearGradient id="gear-plate" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#eceef2" />
              <stop offset=".45" stopColor="#a9adb7" />
              <stop offset=".6" stopColor="#c6c9d1" />
              <stop offset="1" stopColor="#7f838e" />
            </linearGradient>
            <linearGradient id="gear-rod" x1="0" x2="1">
              <stop stopColor="#6d717b" />
              <stop offset=".4" stopColor="#fff" />
              <stop offset="1" stopColor="#5b5f69" />
            </linearGradient>
            <radialGradient id="gear-knob" cx=".36" cy=".28" r=".8">
              <stop stopColor="#7b7f8a" />
              <stop offset=".3" stopColor="#33353c" />
              <stop offset="1" stopColor="#0c0d0f" />
            </radialGradient>
          </defs>

          <rect x="1" y="1" width="198" height="198" rx="26" fill="#17181c" />
          <rect x="4" y="4" width="192" height="192" rx="23" fill="url(#gear-plate)" />
          {SCREWS.map(([x, y]) => (
            <g key={`${x} ${y}`} transform={`translate(${x + (x < 100 ? 6 : -6)} ${y + (y < 100 ? 6 : -6)})`}>
              <circle r="5" fill="#6d717b" />
              <path d="M-3 -2L3 2" stroke="#2b2d33" strokeWidth="1.6" />
            </g>
          ))}

          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={SLOTS} stroke="#f4f5f7" strokeWidth="25" />
            <path d={SLOTS} stroke="#5b5f69" strokeWidth="22" />
            <path d={SLOTS} stroke="#0c0d0f" strokeWidth="18" />
          </g>

          {options.map((option, gear) => {
            const [x, y] = gearPoint(gear);
            const on = gear === value && !neutral;
            return (
              <g key={option} className="gear-number" data-on={on} transform={`translate(${x < 100 ? 26 : 174} ${y})`}>
                <circle r="14" />
                <text dy="7" textAnchor="middle" fontSize="21" fontWeight="700" className="font-display">
                  {gear + 1}
                </text>
              </g>
            );
          })}

          <g ref={lever} transform={`translate(${start})`} className="gear-lever">
            <ellipse cx="6" cy="5" rx="21" ry="14" fill="#000" opacity=".35" />
            <circle r="7" fill="#3a3c43" />
            <path d={`M0 0V${-KNOB_LIFT}`} stroke="url(#gear-rod)" strokeWidth="9" strokeLinecap="round" />
            <rect x="-4.5" y={-KNOB_LIFT} width="9" height={KNOB_LIFT} fill="url(#gear-rod)" />
            <g transform={`translate(0 ${-KNOB_LIFT})`}>
              <circle r="22" fill="url(#gear-knob)" stroke="#0c0d0f" />
              <circle r="14" fill="none" stroke="var(--color-flame)" strokeWidth="2" />
              <text dy="6.5" textAnchor="middle" fontSize="19" fontWeight="700" fill="#fff" className="font-display">
                {neutral ? "N" : value + 1}
              </text>
            </g>
          </g>
        </svg>
        <div className="flex flex-col items-start justify-around gap-2">{[2, 3].map(choice)}</div>
      </div>
    </fieldset>
  );
}
