import Link from "next/link";
import { LOGIN_PATH, REGISTER_PATH, SITE_NAME } from "@/lib/site";

const LINKS = [
  ["#essai", "Essayer"],
  ["#etapes", "Comment ça marche"],
  ["#fiabilite", "Fiabilité"],
  ["#questions", "Questions"],
];

export default function Header() {
  return (
    <header className="band flex items-center gap-x-6 bg-white py-3 whitespace-nowrap">
      <Link href="/" className="mr-auto font-display text-2xl font-bold">
        {SITE_NAME}
      </Link>
      <nav aria-label="Sections" className="hidden gap-7 font-medium lg:flex">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} className="py-2 underline-offset-4 hover:underline">
            {label}
          </a>
        ))}
      </nav>
      <Link
        href={LOGIN_PATH}
        className="hidden py-2 font-medium underline-offset-4 hover:underline sm:block"
      >
        Se connecter
      </Link>
      <Link
        href={REGISTER_PATH}
        className="rounded-md bg-asphalt px-4 py-2.5 font-semibold text-white hover:bg-tarmac"
      >
        Créer un compte
      </Link>
    </header>
  );
}
