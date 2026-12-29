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
            {label}
          </a>
        ))}
      </nav>
      <AccountLinks />
    </header>
  );
}
