import Header from "@/components/landing/Header";
import SiteFooter from "@/components/layout/SiteFooter";
<<<<<<< HEAD
=======
import Reveals from "@/components/Reveals";
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
import type { LegalPageProps } from "@/types/components";

/** Page de texte : titre, introduction et rubriques. */
export default function LegalPage({ title, intro, sections }: LegalPageProps) {
  return (
    <>
      <Header />
      <main className="band bg-white pt-8 pb-20 md:pt-14">
        <div className="mx-auto max-w-[960px]">
<<<<<<< HEAD
          <h1 className="title">{title}</h1>
          <p className="mt-5 max-w-[62ch] text-xl">{intro}</p>
          <div className="mt-10 border-t-4 border-asphalt">
            {sections.map(({ heading, content }) => (
              <section key={heading} className="grid gap-x-10 gap-y-3 border-b-2 border-asphalt/20 py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
=======
          <h1 className="title wipe">{title}</h1>
          <p className="rise mt-5 max-w-[62ch] text-xl">{intro}</p>
          <div className="cascade mt-10 border-t-4 border-asphalt">
            {sections.map(({ heading, content }) => (
              <section key={heading} data-reveal="rise" className="grid gap-x-10 gap-y-3 border-b-2 border-asphalt/20 py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
                <h2 className="font-display text-2xl leading-tight font-bold">{heading}</h2>
                <div className="legal-text max-w-[66ch]">{content}</div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
<<<<<<< HEAD
=======
      <Reveals />
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
    </>
  );
}
