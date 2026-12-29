import Link from "next/link";
import Logo from "@/components/layout/Logo";
import { ESTIMATE_PATH, HISTORY_PATH, LEGAL_LINKS, LOGIN_PATH, REGISTER_PATH, SECTION_LINKS } from "@/lib/site";

const COLUMNS = [
  { title: "Le site", links: SECTION_LINKS },
  {
    title: "Votre voiture",
    links: [
      [ESTIMATE_PATH, "Estimer une voiture"],
      [HISTORY_PATH, "Historique"],
      [LOGIN_PATH, "Se connecter"],
      [REGISTER_PATH, "Créer un compte"],
    ],
  },
  { title: "Informations", links: LEGAL_LINKS },
];

/** Bande de liens en bas de toutes les pages. */
export default function SiteFooter() {
  return (
    <div className="band bg-asphalt pt-12 pb-8 text-white">
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
        <div>
          <Logo />
          <p className="mt-5 max-w-[38ch] text-white/80">
            Le prix d&apos;une voiture d&apos;occasion, estimé à partir de 6&nbsp;925 annonces.
          </p>
        </div>
        <nav aria-label="Pied de page" className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3">
          {COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <h2 className="font-display text-xl font-bold">{title}</h2>
              <ul className="mt-2">
                {links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="nav-link inline-block">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <p className="mt-10 border-t border-white/25 pt-6 text-[15px] text-white/80">
        Projet académique. Données : «&nbsp;Vehicle dataset&nbsp;», CarDekho, Kaggle.
      </p>
    </div>
  );
}
