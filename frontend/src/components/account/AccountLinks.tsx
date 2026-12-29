"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAccount, logout, type Account } from "@/lib/api";
import { ESTIMATE_PATH, HISTORY_PATH, LOGIN_PATH, REGISTER_PATH } from "@/lib/site";

/** Ferme la session et recharge le site : rien du compte ne reste à l'écran. */
export function leave() {
  // Rechargement complet voulu : useRouter garderait la page et son contenu en mémoire.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  logout().then(() => window.location.assign("/"), () => {});
}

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
        <span className="max-w-[12ch] truncate font-medium max-xl:hidden" title={account.email}>
          {account.first_name || account.email}
        </span>
        <Link href={HISTORY_PATH} className="nav-link font-medium">
          Historique
        </Link>
        <button
          type="button"
          className="btn btn-ghost cursor-pointer max-sm:hidden"
          onClick={leave}
        >
          Se déconnecter
        </button>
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
