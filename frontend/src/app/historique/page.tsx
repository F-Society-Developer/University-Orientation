import type { Metadata } from "next";
import History from "@/components/history/History";
import SpacePage from "@/components/space/SpacePage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Historique : ${SITE_NAME}` };

export default function HistoryPage() {
  return (
    <SpacePage>
      <History />
    </SpacePage>
  );
}
