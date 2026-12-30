"use client";

import Link from "next/link";
import LogoutButton from "@/components/account/LogoutButton";
import HistoryItem from "@/components/history/HistoryItem";
import Counter from "@/components/space/Counter";
import QueryState from "@/components/space/QueryState";
import { TireLoader } from "@/components/Tire";
import { useAccount } from "@/hooks/useAccount";
import { SUMMARY_LIMIT, useRecentEstimates } from "@/hooks/useEstimates";
import { ESTIMATE_PATH, formatDay, HISTORY_PATH, LOGIN_PATH, REGISTER_PATH } from "@/lib/site";
import type { Account } from "@/types/api";

const SHOWN = 3;

export default function Dashboard() {
  const query = useAccount();
  if (query.data) return <Space account={query.data} />;
  if (query.isLoading) return <TireLoader text="Ouverture de votre espace…" />;

  return (
    <>
      <h1 className="title wipe">Votre espace</h1>
      <p className="rise mt-4 max-w-[52ch] text-lg">
        Connectez-vous pour retrouver vos estimations et suivre leur précision.
      </p>
      <div className="rise mt-8 flex flex-wrap gap-4 pl-1 [animation-delay:0.1s]">
        <Link href={LOGIN_PATH} className="btn btn-primary btn-lg">
          Se connecter
        </Link>
        <Link href={REGISTER_PATH} className="btn btn-ghost btn-lg">
          Créer un compte
        </Link>
      </div>
      <QueryState query={query} text="" />
    </>
  );
}

function Space({ account }: { account: Account }) {
  const query = useRecentEstimates();
  const items = query.data;
  const sold = items?.filter((item) => item.actual_price !== null && item.predicted_price !== null) ?? [];
  const gap =
    sold.reduce((sum, item) => sum + Math.abs(Number(item.predicted_price) / Number(item.actual_price) - 1), 0) / sold.length;
  const name = [account.first_name, account.last_name].filter(Boolean).join(" ");

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h1 className="title wipe min-w-0 break-words">Bonjour{account.first_name && ` ${account.first_name}`}</h1>
        <Link href={ESTIMATE_PATH} className="btn btn-primary btn-lg rise mr-1 max-sm:ml-1">
          Estimer une voiture
        </Link>
      </div>

      <QueryState query={query} text="Chargement de vos estimations…" />

      {items && (
        <>
          <dl className="dash rise mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-3">
            <Counter label={items.length < SUMMARY_LIMIT ? "Estimations" : `Estimations (${SUMMARY_LIMIT} dernières)`} value={items.length} digits={3} />
            <Counter label="Prix réels ajoutés" value={sold.length} digits={3} />
            <div>
              <dt className="font-display text-xl font-bold">Écart avec vos prix réels</dt>
              <dd className="mt-2 font-display text-3xl leading-[38px] font-bold text-flame">
                {sold.length ? `${Math.round(gap * 100)} % en moyenne` : <span className="text-white/75">Pas encore connu</span>}
              </dd>
            </div>
          </dl>

          <section className="mt-12">
            <h2 className="font-display text-3xl font-bold">Dernières estimations</h2>
            {items.length === 0 ? (
              <p className="mt-3 text-lg">Aucune estimation pour le moment. La première prend moins d&apos;une minute.</p>
            ) : (
              <>
                <ul className="cascade mt-4 border-t-4 border-ink">
                  {items.slice(0, SHOWN).map((item) => (
                    <HistoryItem key={item.id} estimate={item} />
                  ))}
                </ul>
                {items.length > SHOWN && (
                  <Link href={HISTORY_PATH} className="btn btn-ghost mt-7 ml-1">
                    Voir tout l&apos;historique
                  </Link>
                )}
              </>
            )}
          </section>
        </>
      )}

      <section className="mt-12">
        <h2 className="font-display text-3xl font-bold">Mon compte</h2>
        <dl className="mt-4 grid gap-x-10 gap-y-5 border-t-4 border-ink pt-5 sm:grid-cols-3">
          <div>
            <dt className="text-ink/70">Nom</dt>
            <dd className="text-lg font-medium break-words">{name || "Non renseigné"}</dd>
          </div>
          <div>
            <dt className="text-ink/70">E-mail</dt>
            <dd className="text-lg font-medium break-words">{account.email}</dd>
          </div>
          <div>
            <dt className="text-ink/70">Inscription</dt>
            <dd className="text-lg font-medium">{formatDay(account.created_at)}</dd>
          </div>
        </dl>
        <LogoutButton className="btn btn-ghost mt-7 ml-1" />
      </section>
    </>
  );
}
