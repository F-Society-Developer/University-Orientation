import Link from "next/link";
import AccountLinks from "@/components/account/AccountLinks";
import { SECTION_LINKS, SITE_NAME } from "@/lib/site";

export default function Header() {
  return (
    <header className="band flex items-center gap-x-3 bg-white sm:gap-x-6 py-3 whitespace-nowrap">
      <Link href="/" className="mr-auto font-display text-xl leading-tight font-bold max-sm:whitespace-normal sm:text-2xl">
        {SITE_NAME}
      </Link>
      <nav aria-label="Sections" className="hidden gap-4 font-medium lg:flex xl:gap-7">
        {SECTION_LINKS.map(([href, label]) => (
          <a key={href} href={href} className="nav-link">
            {label}
          </a>
        ))}
      </nav>
      <AccountLinks />
    </header>
  );
}
