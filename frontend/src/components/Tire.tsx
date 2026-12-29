const SPOKES = [0, 72, 144, 216, 288];

/** Pneu qui tourne. Décoratif : toujours accompagné d'un texte. */
export default function Tire({ className = "w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={`tire ${className}`}>
      {/* crampons, gomme, liseré */}
      <circle cx="50" cy="50" r="46" fill="none" stroke="var(--rubber)" strokeWidth="8" strokeDasharray="8.04 4" />
      <circle cx="50" cy="50" r="45" fill="var(--rubber)" />
      <circle cx="50" cy="50" r="37" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="42 16.1" />
      {/* jante */}
      <circle cx="50" cy="50" r="30" fill="#3a3c43" stroke="#d5d7dc" strokeWidth="4" />
      {SPOKES.map((angle) => (
        <path key={angle} d="M45 50L41.5 23Q50 20 58.5 23L55 50Z" fill="#d5d7dc" transform={`rotate(${angle} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="9" fill="var(--color-flame)" stroke="#17181c" strokeWidth="2.5" />
    </svg>
  );
}

/** Grand chargement, à la place du contenu attendu. */
export function TireLoader({ text }: { text: string }) {
  return (
    <div role="status" className="tire-loader">
      <Tire className="w-28" />
      <p className="font-display text-2xl font-bold">{text}</p>
    </div>
  );
}
