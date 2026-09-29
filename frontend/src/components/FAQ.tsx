"use client";

import { useState } from "react";

const questions = [
  {
    q: "Mes données financières servent-elles à entraîner vos modèles ?",
    a: "Non. Toutes vos données sont isolées et chiffrées. Nous n'utilisons aucune donnée client pour réentraîner nos modèles globaux.",
  },
  {
    q: "Comment fonctionnent les crédits IA ?",
    a: "1 crédit correspond à l'analyse d'une page de document ou à la génération d'un rapport court. Vos crédits inutilisés sont reportés au mois suivant.",
  },
  {
    q: "Que se passe-t-il si l'IA commet une erreur ?",
    a: "L'interface affiche un score de confiance pour chaque donnée extraite. Si un doute subsiste, la donnée est surlignée pour révision humaine.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-hairline-soft">
      <div className="mx-auto max-w-3xl px-6 py-24 lg:px-8">
        <h2 className="font-serif text-3xl leading-tight text-paper sm:text-4xl">
          Questions fréquentes
        </h2>

        <div className="mt-10 divide-y divide-hairline-soft border-t border-hairline-soft">
          {questions.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="text-paper">{item.q}</span>
                  <span
                    className={`shrink-0 font-mono text-lg text-paper-muted transition-transform ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen
                      ? "grid-rows-[1fr] pb-6 opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <p className="overflow-hidden max-w-xl text-paper-muted">
                    {item.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
