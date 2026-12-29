import type { Metadata } from "next";
import History from "@/components/history/History";
import Header from "@/components/landing/Header";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Historique : ${SITE_NAME}` };

export default function HistoryPage() {
  return (
    <>
      <Header />
      <main className="band bg-white pt-8 pb-20 md:pt-12">
        <History />
      </main>
    </>
  );
}
