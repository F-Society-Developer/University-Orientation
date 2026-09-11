const testimonials = [
  {
    author: "Claire Dubois",
    role: "CFO chez PayTech",
    quote:
      "AuraAI a divisé par 4 le temps de préparation de nos clôtures mensuelles. La précision de l'extraction est bluffante.",
    metric: "-75%",
    metricLabel: "temps de traitement",
  },
  {
    author: "Marc Antoine",
    role: "Directeur Audit chez FinGroup",
    quote:
      "Le respect des normes RGPD et le fait que nos données ne servent pas à l'entraînement public a été l'élément déclencheur.",
    metric: "100%",
    metricLabel: "conforme RGPD",
  },
];

export default function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
      <h2 className="font-serif text-3xl leading-tight text-paper sm:text-4xl">
        Approuvé par les leaders de la finance
      </h2>

      <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-hairline bg-hairline-soft md:grid-cols-2">
        {testimonials.map((t) => (
          <figure key={t.author} className="bg-ink px-8 py-10">
            <p className="font-mono text-3xl text-cyan">{t.metric}</p>
            <p className="mt-1 text-xs text-paper-dim">{t.metricLabel}</p>

            <blockquote className="mt-6 font-serif text-xl leading-snug text-paper">
              &ldquo;{t.quote}&rdquo;
            </blockquote>

            <figcaption className="mt-6 text-sm text-paper-muted">
              {t.author} — {t.role}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
