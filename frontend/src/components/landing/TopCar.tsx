import { useId } from "react";
import type { TopCarProps } from "@/types/components";

const BODY =
  "M22 2C31 2 36 5 37.5 13C38.5 20 38 26 37 32C36 40 37 48 39 56C40.5 64 40 74 38 80C34 85 10 85 6 80C4 74 3.5 64 5 56C7 48 8 40 7 32C6 26 5.5 20 6.5 13C8 5 13 2 22 2Z";

/** Voiture de course vue d'en haut, l'avant vers le haut. En mode sombre, ses phares s'allument. */
export default function TopCar({ ref, className, color, stripe = "#fff" }: TopCarProps) {
  const id = useId();
  return (
    <svg ref={ref} viewBox="0 0 44 88" aria-hidden className={`overflow-visible ${className ?? ""}`}>
      <defs>
        <linearGradient id={`${id}beam`} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="-125">
          <stop stopColor="#fff3c4" stopOpacity=".95" />
          <stop offset=".4" stopColor="#ffeeb0" stopOpacity=".4" />
          <stop offset="1" stopColor="#ffeeb0" stopOpacity="0" />
        </linearGradient>
        {/* Flancs dans l'ombre, dessus dans la lumière */}
        <linearGradient id={`${id}shade`}>
          <stop stopOpacity=".5" />
          <stop offset=".24" stopOpacity="0" />
          <stop offset=".76" stopOpacity="0" />
          <stop offset="1" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id={`${id}glass`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#7fa6bd" />
          <stop offset=".45" stopColor="#1b2f3c" />
          <stop offset="1" stopColor="#0b151c" />
        </linearGradient>
      </defs>

      <path className="headlights" d="M9 9L-14 -125Q4 -134 22 -125L16 7ZM28 7L22 -125Q40 -134 58 -125L35 9Z" fill={`url(#${id}beam)`} />
      <path d={BODY} transform="translate(3 3)" opacity=".35" />
      {/* pneus */}
      <path d="M3 13h5v14H3zM36 13h5v14h-5zM2 58h6v17H2zM36 58h6v17h-6z" fill="#0c0d0f" />
      {/* carrosserie et rétroviseurs */}
      <path d="M8 33L1.5 36.5L2.5 39.5L8 38ZM36 33L42.5 36.5L41.5 39.5L36 38Z" fill={color ?? "var(--color-flame)"} />
      <path d={BODY} fill={color ?? "var(--color-flame)"} />
      <path d="M18 2.4H21V83.6H18ZM23 2.4H26V83.6H23Z" fill={stripe} />
      <path d={BODY} fill={`url(#${id}shade)`} />
      {/* capot : nervures et prises d'air */}
      <path d="M12 12Q13 22 11 32M32 12Q31 22 33 32" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="1" />
      <path d="M12.5 21L16 19V26L13 27.5ZM31.5 21L28 19V26L31 27.5Z" fill="#17181c" />
      {/* pare-brise, vitres, lunette */}
      <path d="M9.5 38Q22 28.5 34.5 38L31.5 46.5Q22 42.5 12.5 46.5Z" fill={`url(#${id}glass)`} />
      <path d="M9 41L11.5 48.5V60L8 64Q9.5 52 9 41ZM35 41L32.5 48.5V60L36 64Q34.5 52 35 41Z" fill="#101a21" />
      <path d="M13 63Q22 66 31 63L33 71Q22 75 11 71Z" fill={`url(#${id}glass)`} />
      <path d="M14 36.5L18.5 34L15.5 44L13.5 44.7Z" fill="#fff" opacity=".35" />
      {/* phares, feux, échappements */}
      <path d="M8 11Q10 5 16 4L13 11L8.5 15ZM36 11Q34 5 28 4L31 11L35.5 15Z" fill="#fff6d6" stroke="#17181c" strokeWidth=".8" />
      <path d="M7 81.5H15V84H8ZM29 81.5H37L36 84H29Z" fill="#c3170d" />
      <path d="M16.5 83.5h3v3h-3zM24.5 83.5h3v3h-3z" fill="#2b2d33" stroke="#9a9da6" strokeWidth=".7" />
      {/* aileron */}
      <path d="M4 79H42V82H4Z" opacity=".3" />
      <path d="M2.5 74.5H41.5V79.5H2.5Z" fill="#17181c" />
      <path d="M2.5 75.6H41.5" stroke="#5b5e67" strokeWidth=".9" />
      <path d="M1 72.5h2.4v9H1zM40.6 72.5H43v9h-2.4z" fill={color ?? "var(--color-flame)"} />

      <g className="headlights">
        <path d="M8 11Q10 5 16 4L13 11L8.5 15ZM36 11Q34 5 28 4L31 11L35.5 15Z" fill="#fff" />
        <path d="M6 81H16V85H7ZM28 81H38L37 85H28Z" fill="#ff2a1f" />
      </g>
    </svg>
  );
}
