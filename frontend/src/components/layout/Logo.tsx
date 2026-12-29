import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import type { LogoProps } from "@/types/components";

const ROAD = "M20.5 24A12.5 12.5 0 1 1 38 34.5Q33 37 33 44";

/** Un point d'interrogation tracé comme une route, une roue en guise de point. Même dessin que src/app/icon.svg. */
export default function Logo({ className = "", compact = false }: LogoProps) {
  const [first, ...rest] = SITE_NAME.split(" ").reverse();

  return (
    <Link href="/" aria-label={`${SITE_NAME}, accueil`} className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 64 64" className={`w-12 flex-none ${compact ? "max-sm:w-10" : ""}`} aria-hidden>
        <rect width="64" height="64" rx="14" fill="#17181c" />
        <g transform="translate(6.5) skewX(-10)" fill="none">
          <path d={ROAD} stroke="var(--color-flame)" strokeWidth="11" />
          <path d={ROAD} stroke="#fff" strokeWidth="1.8" strokeDasharray="5 4" />
        </g>
        <circle cx="31.5" cy="53.5" r="5.8" fill="#fff" />
        <circle cx="31.5" cy="53.5" r="2.3" fill="#17181c" />
      </svg>
      <span className={`font-display text-[1.4rem] leading-[0.92] font-bold uppercase ${compact ? "max-sm:text-lg max-[374px]:hidden" : ""}`}>
        {rest.reverse().join(" ")}
        <br />
        {first}
      </span>
    </Link>
  );
}
