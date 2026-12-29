import FooterLinks from "@/components/layout/FooterLinks";
import Logo from "@/components/layout/Logo";
import { CREDITS } from "@/lib/site";

/** Pied de page des pages intérieures ; le landing a sa propre scène. */
export default function SiteFooter() {
  return (
    <footer className="band bg-asphalt pt-12 pb-8 text-white">
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <Logo />
        </div>
        <FooterLinks />
      </div>
      <p className="mt-10 border-t border-white/25 pt-6 text-[15px] text-white/80">{CREDITS}</p>
    </footer>
  );
}
