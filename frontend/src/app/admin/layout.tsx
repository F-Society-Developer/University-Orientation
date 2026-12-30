import type { Metadata } from "next";
import AdminGate from "@/components/admin/AdminGate";
import SpacePage from "@/components/space/SpacePage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `Administration : ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SpacePage>
      <AdminGate>{children}</AdminGate>
    </SpacePage>
  );
}
