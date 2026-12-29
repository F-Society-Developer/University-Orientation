import Link from "next/link";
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

/** Tous les liens du site, en trois colonnes. */
export default function FooterLinks() {
  return (
    <nav aria-label="Pied de page" className="grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-[repeat(3,auto)] sm:justify-between lg:gap-x-12">
      {COLUMNS.map(({ title, links }) => (
        <div key={title}>
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <ul className="mt-1">
            {links.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="nav-link inline-block py-1.5! sm:whitespace-nowrap">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
