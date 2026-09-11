const before = [
  "Des heures sur d'immenses fichiers Excel",
  "Erreurs de saisie et oublis coûteux",
  "Mises à jour longues et fastidieuses",
];

const after = [
  "Rapports structurés générés en un clic",
  "Détection automatique des anomalies en temps réel",
  "Intégration directe avec vos outils comptables",
];

export default function ProblemSolution() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
      <h2 className="max-w-lg font-serif text-3xl leading-tight text-paper sm:text-4xl">
        Laissez l&apos;IA gérer les tâches chronophages
      </h2>

      <div className="mt-12 grid overflow-hidden rounded-2xl border border-hairline md:grid-cols-2">
        <div className="p-8 md:p-10">
          <p className="text-sm text-paper-dim">Analyse manuelle</p>
          <ul className="mt-6 space-y-5">
            {before.map((point) => (
              <li key={point} className="flex gap-3 text-paper-muted">
                <span className="mt-2.5 h-px w-4 shrink-0 bg-hairline" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-hairline bg-ink-panel/60 p-8 md:border-t-0 md:border-l md:p-10">
          <p className="text-sm text-cyan">Avec AuraAI</p>
          <ul className="mt-6 space-y-5">
            {after.map((point) => (
              <li key={point} className="flex gap-3 text-paper">
                <span className="mt-2.5 h-px w-4 shrink-0 bg-cyan" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
