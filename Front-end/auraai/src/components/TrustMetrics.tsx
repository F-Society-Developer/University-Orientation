const metrics = [
  { value: "10M+", label: "Documents analysés" },
  { value: "99.4%", label: "Précision des prédictions" },
  { value: "15h/sem", label: "Gagnées par analyste" },
];

const logos = ["KPMG", "Revolut", "BNP Paribas", "Qonto", "Deloitte"];

export default function TrustMetrics() {
  return (
    <section className="border-y border-hairline-soft">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid divide-y divide-hairline-soft sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {metrics.map((metric) => (
            <div key={metric.label} className="py-8 sm:px-8 sm:py-10">
              <p className="font-mono text-3xl text-paper sm:text-4xl">
                {metric.value}
              </p>
              <p className="mt-1 text-sm text-paper-muted">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-hairline-soft">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-4 px-6 py-8 lg:px-8">
          <span className="text-xs text-paper-dim">Utilisé par</span>
          {logos.map((logo) => (
            <span
              key={logo}
              className="font-serif text-lg text-paper-muted/80"
            >
              {logo}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
