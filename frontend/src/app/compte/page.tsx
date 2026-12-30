import type { Metadata } from "next";
import Dashboard from "@/components/account/Dashboard";
import SpacePage from "@/components/space/SpacePage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Mon espace : ${SITE_NAME}` };

export default function AccountSpacePage() {
  return (
    <SpacePage>
      <Dashboard />
    </SpacePage>
  );
}
