import Link from "next/link";
import { LOGIN_PATH, REGISTER_PATH, SITE_NAME } from "@/lib/site";

const LINKS = [
  ["/#essai", "Essayer"],
  ["/#etapes", "Comment ça marche"],
  ["/#fiabilite", "Fiabilité"],
  ["/#questions", "Questions"],
];

export default function Header() {
  return (
    <header className="band flex items-center gap-x-3 bg-white sm:gap-x-6 py-3 whitespace-nowrap">
      <Link href="/" className="mr-auto font-display text-xl leading-tight font-bold max-sm:whitespace-normal sm:text-2xl">
        {SITE_NAME}
      </Link>
      <nav aria-label="Sections" className="hidden gap-7 font-medium lg:flex">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} className="nav-link">
            {label}
          </a>
        ))}
      </nav>
      <Link
        href={LOGIN_PATH}
        className="btn btn-ghost max-sm:hidden"
      >
        Se connecter
      </Link>
      <Link
        href={REGISTER_PATH}
        className="btn btn-primary"
      >
        Créer un compte
      </Link>
    </header>
  );
}
