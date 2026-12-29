import type { Metadata } from "next";
import History from "@/components/history/History";
import Header from "@/components/landing/Header";
import SiteFooter from "@/components/layout/SiteFooter";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Historique : ${SITE_NAME}` };

export default function HistoryPage() {
  return (
    <>
      <Header />
      <main className="band min-h-[calc(100svh-70px)] bg-white pt-8 pb-20 md:pt-12">
        <History />
      </main>
      <footer>
        <SiteFooter />
      </footer>
    </>
  );
}
