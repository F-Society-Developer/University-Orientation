import type { Metadata } from "next";
import AccountPage from "@/components/account/AccountPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Créer un compte : ${SITE_NAME}` };

export default function RegisterPage() {
  return <AccountPage mode="register" />;
}
