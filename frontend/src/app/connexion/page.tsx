import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Se connecter : ${SITE_NAME}` };

export default function LoginPage() {
  return <AccountPage mode="login" />;
}
