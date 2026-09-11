const links = [
  { label: "Fonctionnalités", href: "#fonctionnalites" },
  { label: "Démo", href: "#demo" },
  { label: "Sécurité", href: "#securite" },
  { label: "Tarifs", href: "#tarifs" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-hairline-soft/60 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 lg:px-8">
        <a href="#top" className="font-serif text-xl tracking-tight text-paper">
          Aura<span className="italic text-paper-muted">AI</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-paper-muted transition-colors hover:text-paper"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#connexion"
            className="hidden text-sm text-paper-muted transition-colors hover:text-paper sm:block"
          >
            Connexion
          </a>
          <a
            href="#essai"
            className="rounded-full bg-paper px-4 py-2 text-sm font-medium text-ink transition-transform hover:scale-[1.03]"
          >
            Essayer gratuitement
          </a>
        </div>
      </div>
    </header>
  );
}
