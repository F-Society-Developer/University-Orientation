export default function Hero() {
  return (
    <section id="top" className="glow relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-28">
      <div className="mx-auto grid max-w-6xl gap-14 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8">
        <div className="rise-in">
          <span className="inline-flex items-center gap-2 rounded-full border border-hairline px-3 py-1 text-xs text-paper-muted">
            Modèle v2.5 disponible
            <span className="text-cyan">précision accrue de 40%</span>
          </span>

          <h1 className="mt-6 max-w-xl font-serif text-4xl leading-[1.1] text-paper sm:text-5xl lg:text-[3.4rem]">
            Générez des rapports financiers conformes en{" "}
            <em className="gradient-text not-italic">30 secondes</em>
          </h1>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-paper-muted">
            AuraAI automatise l&apos;extraction de données, l&apos;analyse des
            risques et la rédaction de bilans grâce à une IA sécurisée,
            entraînée pour votre secteur.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#essai"
              className="rounded-full bg-paper px-6 py-3 text-sm font-medium text-ink transition-transform hover:scale-[1.03]"
            >
              Démarrer l&apos;essai gratuit (14 jours)
            </a>
            <a
              href="#demo"
              className="rounded-full border border-hairline px-6 py-3 text-sm font-medium text-paper transition-colors hover:border-paper-muted"
            >
              Réserver une démo
            </a>
          </div>

          <p className="mt-5 text-xs text-paper-dim">
            Sans carte de crédit · Conforme RGPD &amp; SOC 2
          </p>
        </div>

        <div
          className="rise-in rounded-2xl border border-hairline bg-ink-panel/70 p-1.5 shadow-[0_40px_80px_-30px_rgba(6,182,212,0.25)]"
          style={{ animationDelay: "120ms" }}
        >
          <div className="rounded-xl border border-hairline-soft bg-ink-raised/80 p-5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
              <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
              <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
              <span className="ml-3 font-mono text-[11px] text-paper-dim">
                aura://analyse
              </span>
            </div>

            <div className="mt-5 rounded-lg border border-hairline-soft bg-ink px-4 py-3">
              <p className="font-mono text-[13px] text-paper-muted">
                Analyse{" "}
                <span className="text-paper">
                  Facture_Fournisseur_2026.pdf
                </span>
              </p>
            </div>

            <div className="mt-4 space-y-0 rounded-lg border border-hairline-soft">
              {[
                ["Fournisseur", "TechCorp SAS"],
                ["Montant HT", "12 450,00 €"],
                ["TVA", "2 490,00 €"],
                ["Risque d'anomalie", "Faible — 0.02%"],
              ].map(([label, value], i) => (
                <div
                  key={label}
                  className={`flex items-center justify-between px-4 py-3 ${
                    i !== 0 ? "border-t border-hairline-soft" : ""
                  }`}
                >
                  <span className="text-sm text-paper-muted">{label}</span>
                  <span className="font-mono text-sm text-paper">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-4 font-mono text-[11px] text-cyan">
              généré en 1.2s
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
