import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

/** Même dessin que l'icône de l'onglet (src/app/icon.svg), avec le nom du site. */
export default function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-3 font-display text-3xl leading-none font-bold">
      <svg viewBox="0 0 32 32" className="w-12 flex-none" aria-hidden>
        <rect width="32" height="32" rx="7" fill="var(--color-flame)" />
        <path d="M8 14l2.4-6.2Q11 6 13 6h6q2 0 2.6 1.8L24 14q3 1 3 5v5q0 2-2 2H7q-2 0-2-2v-5q0-4 3-5z" fill="#17181c" />
        <path d="M10.6 13.4L12.4 9h7.2l1.8 4.4z" fill="#cfe6f2" />
        <rect x="7.5" y="18" width="4.5" height="3" rx="1.5" fill="var(--color-flame)" />
        <rect x="20" y="18" width="4.5" height="3" rx="1.5" fill="var(--color-flame)" />
      </svg>
      {SITE_NAME}
    </Link>
  );
}
