const features = [
  {
    title: "Modèles personnalisés",
    description:
      "L'IA apprend sur votre historique documentaire pour adopter votre vocabulaire métier.",
    icon: (
      <path d="M9 3a3 3 0 00-3 3v.5A2.5 2.5 0 003.5 9v0A2.5 2.5 0 006 11.5V13a3 3 0 003 3M9 3a3 3 0 013 3v.5m-3-3.5v13m3-9.5A2.5 2.5 0 0114.5 9v0a2.5 2.5 0 01-2.5 2.5V13a3 3 0 01-3 3" />
    ),
  },
  {
    title: "50+ intégrations natives",
    description:
      "Connectez AuraAI à QuickBooks, SAP, Notion, Slack et vos API internes.",
    icon: <path d="M11 3L4 13h5l-1 8 7-10H10l1-8z" />,
  },
  {
    title: "Validation humaine",
    description:
      "Gardez le contrôle : révisez et ajustez les suggestions de l'IA avant validation.",
    icon: <path d="M9 12l2 2 4-4m5 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
  },
  {
    title: "Espace collaboratif",
    description:
      "Travaillez en équipe sur les rapports générés et partagez des accès sécurisés.",
    icon: <path d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m5-2a4 4 0 100-8 4 4 0 000 8zm6 3a4 4 0 00-3-3.87" />,
  },
];

export default function Features() {
  return (
    <section id="fonctionnalites" className="border-t border-hairline-soft">
      <div className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
        <h2 className="max-w-lg font-serif text-3xl leading-tight text-paper sm:text-4xl">
          Une suite IA conçue pour les exigences professionnelles
        </h2>

        <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2">
          {features.map((feature) => (
            <div key={feature.title} className="flex gap-5">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mt-1 h-6 w-6 shrink-0 text-cyan"
              >
                {feature.icon}
              </svg>
              <div>
                <h3 className="text-lg text-paper">{feature.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-paper-muted">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
