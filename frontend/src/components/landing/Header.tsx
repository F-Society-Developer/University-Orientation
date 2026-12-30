import AccountLinks from "@/components/account/AccountLinks";
import Logo from "@/components/layout/Logo";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { SECTION_LINKS } from "@/lib/site";

export default function Header() {
  return (
    <header className="band flex items-center gap-x-2 bg-paper py-3 sm:gap-x-4 xl:gap-x-6 whitespace-nowrap">
      <Logo compact className="mr-auto" />
      <nav aria-label="Sections" className="hidden gap-4 font-medium lg:flex xl:gap-7">
        {SECTION_LINKS.map(([href, label]) => (
          <a key={href} href={href} className="nav-link">
            {label}
          </a>
        ))}
      </nav>
      <ThemeToggle className="max-xl:-mx-3" />
      <AccountLinks />
    </header>
  );
}
