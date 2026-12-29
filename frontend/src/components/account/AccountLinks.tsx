"use client";

import Link from "next/link";
import LogoutButton from "@/components/account/LogoutButton";
import { useAccount } from "@/hooks/useAccount";
import { ESTIMATE_PATH, HISTORY_PATH, LOGIN_PATH, REGISTER_PATH } from "@/lib/site";

/** Boutons du menu : connexion et inscription, ou le compte ouvert. */
export default function AccountLinks() {
  const { data: account } = useAccount();

  if (account) {
    return (
      <>
        <span className="max-w-[12ch] truncate font-medium max-xl:hidden" title={account.email}>
          {account.first_name || account.email}
        </span>
        <Link href={HISTORY_PATH} className="nav-link font-medium">
          Historique
        </Link>
        <LogoutButton className="btn btn-ghost max-sm:hidden" />
        <Link href={ESTIMATE_PATH} className="btn btn-primary">
          Estimer
        </Link>
      </>
    );
  }

  return (
    <>
      <Link href={LOGIN_PATH} className="btn btn-ghost max-sm:hidden">
        Se connecter
      </Link>
      <Link href={REGISTER_PATH} className="btn btn-primary">
        Créer un compte
      </Link>
    </>
  );
}
