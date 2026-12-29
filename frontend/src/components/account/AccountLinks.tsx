"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAccount, logout, type Account } from "@/lib/api";
import { ESTIMATE_PATH, LOGIN_PATH, REGISTER_PATH } from "@/lib/site";

/** Boutons du menu : connexion et inscription, ou le compte ouvert. */
export default function AccountLinks() {
  const [account, setAccount] = useState<Account | null>(null);

  useEffect(() => {
    let active = true;
    getAccount().then(
      (found) => active && setAccount(found),
      () => {}, // API éteinte : le menu reste celui d'un visiteur
    );
    return () => {
      active = false;
    };
  }, []);

  if (account) {
    return (
      <>
        <span className="max-w-[16ch] truncate font-medium max-md:hidden" title={account.email}>
          {account.first_name || account.email}
        </span>
        <button
          type="button"
          className="btn btn-ghost cursor-pointer"
          onClick={() => logout().then(() => setAccount(null), () => {})}
        >
          Se déconnecter
        </button>
        <Link href={ESTIMATE_PATH} className="btn btn-primary max-sm:hidden">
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
