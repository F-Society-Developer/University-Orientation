import Header from "@/components/landing/Header";
import SiteFooter from "@/components/layout/SiteFooter";
import SpaceTabs from "@/components/space/SpaceTabs";

/** Cadre commun de l'espace client et de l'administration. */
export default function SpacePage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="band min-h-[calc(100svh-70px)] bg-paper pt-6 pb-20">
        <div className="mx-auto max-w-[1040px]">
          <SpaceTabs />
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
