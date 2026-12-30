"use client";

import Link from "next/link";
import QueryState from "@/components/space/QueryState";
import { TireLoader } from "@/components/Tire";
import { useAccount } from "@/hooks/useAccount";
import { ACCOUNT_PATH, LOGIN_PATH } from "@/lib/site";

/**
 * N'affiche les pages d'administration qu'aux administrateurs. Simple confort :
 * la vraie protection est dans le backend, qui refuse les données aux autres comptes.
 */
export default function AdminGate({ children }: { children: React.ReactNode }) {
  const query = useAccount();
  const { data: account } = query;
  if (account?.role === "admin") return children;
  if (query.isLoading) return <TireLoader text="Ouverture de l'administration…" />;

  return (
    <>
      <h1 className="title wipe">Accès réservé</h1>
      <p className="rise mt-4 max-w-[52ch] text-lg">
        {account
          ? "Cette partie est réservée aux administrateurs du site."
          : "Connectez-vous avec un compte administrateur pour continuer."}
      </p>
      <Link href={account ? ACCOUNT_PATH : LOGIN_PATH} className="btn btn-primary btn-lg rise mt-8 ml-1 [animation-delay:0.1s]">
        {account ? "Retour à mon espace" : "Se connecter"}
      </Link>
      <QueryState query={query} text="" />
    </>
  );
}
