"use client";

import { useState } from "react";

type Plan = {
  name: string;
  monthly: number | null;
  credits: string;
  features: string[];
  cta: string;
  featured?: boolean;
  badge?: string;
};

const plans: Plan[] = [
  {
    name: "Starter",
    monthly: 49,
    credits: "500 crédits IA / mois",
    features: [
      "1 utilisateur",
      "Extraction de documents standards",
      "Support par e-mail",
      "Export PDF / CSV",
    ],
    cta: "Démarrer l'essai",
  },
  {
    name: "Pro",
    monthly: 149,
    credits: "3 000 crédits IA / mois",
    features: [
      "Jusqu'à 5 utilisateurs",
      "Modèles d'IA personnalisables",
      "Intégrations API & webhooks",
      "Support prioritaire 24/7",
    ],
    cta: "Essayer gratuitement",
    featured: true,
    badge: "Le plus populaire",
  },
  {
    name: "Enterprise",
    monthly: null,
    credits: "Crédits illimités",
    features: [
      "Utilisateurs illimités",
      "SLA garanti 99.9%",
      "Serveur dédié / on-premise possible",
      "Account manager dédié",
    ],
    cta: "Contacter l'équipe",
  },
];

export default function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="tarifs" className="border-t border-hairline-soft">
      <div className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-md font-serif text-3xl leading-tight text-paper sm:text-4xl">
            Des tarifs transparents basés sur votre volume
          </h2>

          <div className="flex items-center gap-3 rounded-full border border-hairline p-1 text-sm">
            <button
              onClick={() => setAnnual(false)}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                !annual ? "bg-paper text-ink" : "text-paper-muted"
              }`}
            >
              Mensuel
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                annual ? "bg-paper text-ink" : "text-paper-muted"
              }`}
            >
              Annuel (-20%)
            </button>
          </div>
        </div>

        <div className="mt-12 grid overflow-hidden rounded-2xl border border-hairline md:grid-cols-3">
          {plans.map((plan, i) => {
            const price = plan.monthly
              ? annual
                ? Math.round(plan.monthly * 0.8)
                : plan.monthly
              : null;

            return (
              <div
                key={plan.name}
                className={`relative flex flex-col p-8 ${
                  i !== 0 ? "border-t border-hairline md:border-t-0 md:border-l" : ""
                } ${plan.featured ? "bg-ink-panel/60" : ""}`}
              >
                {plan.badge && (
                  <span className="absolute right-8 top-8 rounded-full border border-cyan/40 px-3 py-1 text-[11px] text-cyan">
                    {plan.badge}
                  </span>
                )}

                <h3 className="text-lg text-paper">{plan.name}</h3>

                <p className="mt-6 font-mono text-3xl text-paper">
                  {price !== null ? (
                    <>
                      {price}€<span className="text-base text-paper-muted"> / mois</span>
                    </>
                  ) : (
                    "Sur devis"
                  )}
                </p>
                <p className="mt-1 text-sm text-paper-dim">{plan.credits}</p>

                <ul className="mt-8 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-3 text-sm text-paper-muted">
                      <span className="mt-2 h-px w-3 shrink-0 bg-hairline" />
                      {f}
                    </li>
                  ))}
                </ul>

                <a
                  href="#essai"
                  className={`mt-8 rounded-full px-5 py-2.5 text-center text-sm font-medium transition-transform hover:scale-[1.02] ${
                    plan.featured
                      ? "bg-paper text-ink"
                      : "border border-hairline text-paper"
                  }`}
                >
                  {plan.cta}
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
