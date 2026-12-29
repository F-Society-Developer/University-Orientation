// Tracés relevés dans hero.png (1774 x 887) : à refaire si l'image change.
const VIEW = "0 0 1774 887";
const NEAR = "M815 446Q700 458 620 481T520 521L550 547Q600 552 660 541T760 525";
const FAR = "M100 417Q72 452 62 505";

/** Phares allumés, posés sur la voiture du hero. Visibles en mode sombre. */
export function Headlights() {
  return (
    <svg viewBox={VIEW} aria-hidden className="headlights absolute inset-0 h-full w-full" fill="none">
      <defs>
        <radialGradient id="headlight-halo">
          <stop stopColor="#eaf6ff" stopOpacity=".85" />
          <stop offset=".35" stopColor="#bfe2ff" stopOpacity=".35" />
          <stop offset="1" stopColor="#bfe2ff" stopOpacity="0" />
        </radialGradient>
        <filter id="headlight-blur" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <ellipse cx="672" cy="506" rx="270" ry="150" fill="url(#headlight-halo)" />
      <ellipse cx="78" cy="462" rx="78" ry="110" fill="url(#headlight-halo)" />
      <g stroke="#cfeaff" strokeWidth="16" strokeLinecap="round" filter="url(#headlight-blur)">
        <path d={NEAR} />
        <path d={FAR} />
      </g>
      <g stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d={NEAR} />
        <path d={FAR} />
      </g>
      <circle cx="665" cy="511" r="30" fill="#fff" filter="url(#headlight-blur)" />
      <circle cx="730" cy="500" r="24" fill="#fff" filter="url(#headlight-blur)" />
      <circle cx="665" cy="511" r="15" fill="#fff" />
      <circle cx="730" cy="500" r="12" fill="#fff" />
    </svg>
  );
}

/** Faisceau devant la voiture, dessiné derrière elle : il dépasse par la gauche. */
export function HeadlightBeam() {
  return (
    <svg viewBox={VIEW} aria-hidden className="headlights absolute inset-0 h-full w-full overflow-visible" fill="none">
      <defs>
        <linearGradient id="headlight-beam" gradientUnits="userSpaceOnUse" x1="160" y1="480" x2="-620" y2="600">
          <stop stopColor="#eaf6ff" stopOpacity=".6" />
          <stop offset=".45" stopColor="#cfe8ff" stopOpacity=".2" />
          <stop offset="1" stopColor="#cfe8ff" stopOpacity="0" />
        </linearGradient>
        <filter id="headlight-soft" x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <g fill="url(#headlight-beam)" filter="url(#headlight-soft)">
        <path d="M160 420L-640 330V800L160 540Z" />
        <path d="M200 470L-640 520V860L200 640Z" />
      </g>
    </svg>
  );
}
