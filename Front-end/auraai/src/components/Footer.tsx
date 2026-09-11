const columns = [
  {
    title: "Produit",
    links: ["Fonctionnalités", "Intégrations", "Tarifs", "Changelog", "API Docs"],
  },
  {
    title: "Sécurité & IA",
    links: [
      "Charte IA éthique",
      "Confidentialité & RGPD",
      "Sécurité des données",
      "Statut des serveurs",
    ],
  },
  {
    title: "Entreprise",
    links: ["À propos", "Blog", "Carrières", "Contact"],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-hairline-soft bg-black/40">
      <div className="mx-auto max-w-6xl px-6 py-16 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <span className="font-serif text-xl text-paper">
              Aura<span className="italic text-paper-muted">AI</span>
            </span>
            <p className="mt-4 max-w-[220px] text-sm text-paper-dim">
              Analyse financière augmentée par l&apos;IA, pensée pour les
              équipes exigeantes.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-sm text-paper">{col.title}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-paper-dim transition-colors hover:text-paper-muted"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-hairline-soft pt-8 text-xs text-paper-dim sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AuraAI Technologies Inc. Tous droits réservés.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-paper-muted">
              Mentions légales
            </a>
            <a href="#" className="hover:text-paper-muted">
              CGU / CGV
            </a>
            <a href="#" className="hover:text-paper-muted">
              Politique de cookies
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
