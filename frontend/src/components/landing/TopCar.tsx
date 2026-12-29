import type { Ref } from "react";

/** Voiture vue d'en haut, l'avant vers le haut. */
export default function TopCar({
  ref,
  className,
  color = "var(--color-flame)",
}: {
  ref?: Ref<SVGSVGElement>;
  className?: string;
  color?: string;
}) {
  return (
    <svg ref={ref} viewBox="0 0 44 88" aria-hidden className={className}>
      <path d="M7 14h-3v13h3zM40 14h-3v13h3zM7 60h-3v15h3zM40 60h-3v15h3z" fill="#0c0d0f" />
      <path d="M22 2Q35 2 37 12L38 30Q36 40 38 54L39 74Q38 84 30 85H14Q6 84 5 74L6 54Q8 40 6 30L7 12Q9 2 22 2Z" fill={color} />
      <path d="M6 34L1 37L6 39ZM38 34L43 37L38 39Z" fill={color} />
      <path d="M9 9Q12 5 16 5L13 12ZM35 9Q32 5 28 5L31 12Z" fill="#fff6d6" />
      <path d="M15 16L18 27M29 16L26 27" stroke="#8f3a00" strokeWidth="2" />
      <path d="M10 36Q22 28 34 36L31 45Q22 41 13 45Z" fill="#13242f" />
      <path d="M13 47Q22 44 31 47V62Q22 65 13 62Z" fill="#17181c" />
      <path d="M13 65Q22 68 31 65L33 72Q22 76 11 72Z" fill="#13242f" />
      <path d="M4 79H40V84H4Z" fill="#17181c" />
    </svg>
  );
}
