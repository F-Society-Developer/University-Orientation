const guarantees = [
  "Vos données ne sont pas utilisées pour entraîner des modèles publics.",
  "Hébergement souverain sur des serveurs certifiés en Europe (ISO 27001).",
  "Suppression complète des données sur simple demande via API.",
];

const badges = ["Conforme RGPD", "SOC 2 Type II", "Chiffrement AES-256"];

export default function Security() {
  return (
    <section id="securite" className="border-t border-hairline-soft bg-ink-panel/40">
      <div className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="font-serif text-3xl leading-tight text-paper sm:text-4xl">
              Vos données sont votre propriété. Point.
            </h2>
            <div className="mt-8 flex flex-wrap gap-2">
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-hairline px-3 py-1.5 text-xs text-paper-muted"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <ul className="divide-y divide-hairline-soft border-t border-hairline-soft">
            {guarantees.map((point) => (
              <li key={point} className="flex gap-5 py-5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-1 h-5 w-5 shrink-0 text-cyan"
                >
                  <path d="M20 7L9 18l-5-5" />
                </svg>
                <span className="text-paper-muted">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
