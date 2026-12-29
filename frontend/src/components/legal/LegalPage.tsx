import Header from "@/components/landing/Header";
import SiteFooter from "@/components/layout/SiteFooter";
import Reveals from "@/components/Reveals";
import type { LegalPageProps } from "@/types/components";

/** Page de texte : titre, introduction et rubriques. */
export default function LegalPage({ title, intro, sections }: LegalPageProps) {
  return (
    <>
      <Header />
      <main className="band bg-white pt-8 pb-20 md:pt-14">
        <div className="mx-auto max-w-[960px]">
          <h1 className="title wipe">{title}</h1>
          <p className="rise mt-5 max-w-[62ch] text-xl">{intro}</p>
          <div className="cascade mt-10 border-t-4 border-asphalt">
            {sections.map(({ heading, content }) => (
              <section key={heading} data-reveal="rise" className="grid gap-x-10 gap-y-3 border-b-2 border-asphalt/20 py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
                <h2 className="font-display text-2xl leading-tight font-bold">{heading}</h2>
                <div className="legal-text max-w-[66ch]">{content}</div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
      <Reveals />
    </>
  );
}
