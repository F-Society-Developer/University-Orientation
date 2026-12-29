<<<<<<< HEAD
<<<<<<< HEAD
import AccountLinks from "@/components/account/AccountLinks";
import Logo from "@/components/layout/Logo";
import { SECTION_LINKS } from "@/lib/site";

export default function Header() {
  return (
    <header className="band flex items-center gap-x-3 bg-white sm:gap-x-6 py-3 whitespace-nowrap">
      <Logo compact className="mr-auto" />
      <nav aria-label="Sections" className="hidden gap-4 font-medium lg:flex xl:gap-7">
        {SECTION_LINKS.map(([href, label]) => (
          <a key={href} href={href} className="nav-link">
=======
import Link from "next/link";
import { LOGIN_PATH, REGISTER_PATH, SITE_NAME } from "@/lib/site";

const LINKS = [
  ["#etapes", "Comment ça marche"],
  ["#fiabilite", "Fiabilité"],
  ["#questions", "Questions"],
];

export default function Header() {
  return (
    <header className="band flex items-center gap-x-6 bg-sun py-3 whitespace-nowrap">
      <Link href="/" className="mr-auto font-display text-2xl font-bold">
        {SITE_NAME}
      </Link>
      <nav aria-label="Sections" className="hidden gap-7 font-medium lg:flex">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} className="py-2 underline-offset-4 hover:underline">
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
import AccountLinks from "@/components/account/AccountLinks";
import Logo from "@/components/layout/Logo";
import { SECTION_LINKS } from "@/lib/site";

export default function Header() {
  return (
    <header className="band flex items-center gap-x-3 bg-white sm:gap-x-6 py-3 whitespace-nowrap">
      <Logo compact className="mr-auto" />
      <nav aria-label="Sections" className="hidden gap-4 font-medium lg:flex xl:gap-7">
        {SECTION_LINKS.map(([href, label]) => (
          <a key={href} href={href} className="nav-link">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
            {label}
          </a>
        ))}
      </nav>
<<<<<<< HEAD
<<<<<<< HEAD
      <AccountLinks />
=======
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
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
      <AccountLinks />
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
    </header>
  );
}
