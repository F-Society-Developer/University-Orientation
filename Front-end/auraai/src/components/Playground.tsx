"use client";

import { useState } from "react";

type Sample = {
  file: string;
  fields: [string, string][];
  risk: string;
  time: string;
};

const samples: Record<string, Sample> = {
  "Facture fournisseur": {
    file: "Facture_Fournisseur_2026.pdf",
    fields: [
      ["Fournisseur", "TechCorp SAS"],
      ["Montant HT", "12 450,00 €"],
      ["TVA", "2 490,00 €"],
    ],
    risk: "Faible — 0.02%",
    time: "1.2s",
  },
  "Relevé bancaire": {
    file: "Releve_BNP_Aout2026.pdf",
    fields: [
      ["Titulaire", "Fingroup SARL"],
      ["Solde final", "184 320,50 €"],
      ["Mouvements", "312 opérations"],
    ],
    risk: "Moyen — 1.8%",
    time: "2.4s",
  },
  "Note de frais": {
    file: "Note_Frais_Q3_2026.pdf",
    fields: [
      ["Employé", "L. Bernard"],
      ["Total remboursable", "842,10 €"],
      ["Justificatifs", "9 / 9 fournis"],
    ],
    risk: "Faible — 0.05%",
    time: "0.9s",
  },
};

export default function Playground() {
  const [active, setActive] = useState<keyof typeof samples>(
    "Facture fournisseur"
  );
  const sample = samples[active];

  return (
    <section id="demo" className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
      <div className="max-w-lg">
        <h2 className="font-serif text-3xl leading-tight text-paper sm:text-4xl">
          Testez la puissance d&apos;AuraAI directement ici
        </h2>
        <p className="mt-4 text-paper-muted">
          Sélectionnez un type de document brut et voyez comment l&apos;IA le
          transforme.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {Object.keys(samples).map((key) => (
            <button
              key={key}
              onClick={() => setActive(key)}
              className={`whitespace-nowrap rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                active === key
                  ? "border-cyan/60 bg-ink-panel text-paper"
                  : "border-hairline text-paper-muted hover:border-paper-muted"
              }`}
            >
              {key}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-hairline bg-ink-panel/60 p-6">
          <div className="flex items-center justify-between border-b border-hairline-soft pb-4">
            <p className="font-mono text-[13px] text-paper-muted">
              {sample.file}
            </p>
            <span className="font-mono text-[11px] text-cyan">
              généré en {sample.time}
            </span>
          </div>

          <div className="mt-4 divide-y divide-hairline-soft">
            {sample.fields.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between py-3">
                <span className="text-sm text-paper-muted">{label}</span>
                <span className="font-mono text-sm text-paper">{value}</span>
              </div>
            ))}
            <div className="flex items-center justify-between py-3">
              <span className="text-sm text-paper-muted">
                Risque d&apos;anomalie
              </span>
              <span className="font-mono text-sm text-paper">
                {sample.risk}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
