"use client";

import Link from "next/link";
import LogoutButton from "@/components/account/LogoutButton";
import HistoryItem from "@/components/history/HistoryItem";
import Tire, { TireLoader } from "@/components/Tire";
import { ApiError } from "@/lib/api";
import { useHistory } from "@/hooks/useEstimates";
import { ESTIMATE_PATH, LOGIN_PATH, REGISTER_PATH } from "@/lib/site";

export default function History() {
  const history = useHistory();
  const { data: items, error } = history;

  if (error instanceof ApiError && error.status === 401) {
    return (
      <div className="mx-auto max-w-[960px]">
        <h1 className="title wipe">Votre historique</h1>
        <p className="rise mt-4 max-w-[52ch] text-lg">
          Connectez-vous pour retrouver vos estimations. Celles faites sans compte n&apos;y figurent pas.
        </p>
        <div className="rise mt-8 flex flex-wrap gap-4 pl-1 [animation-delay:0.1s]">
          <Link href={LOGIN_PATH} className="btn btn-primary btn-lg">
            Se connecter
          </Link>
          <Link href={REGISTER_PATH} className="btn btn-ghost btn-lg">
            Créer un compte
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[960px]">
      <h1 className="title wipe">Votre historique</h1>

      {history.isLoading && <TireLoader text="Chargement de vos estimations…" />}

      {items?.length === 0 && (
        <>
          <p className="rise mt-4 text-lg">Aucune estimation pour le moment.</p>
          <Link href={ESTIMATE_PATH} className="btn btn-primary btn-lg rise mt-8 ml-1 [animation-delay:0.1s]">
            Estimer une voiture
          </Link>
        </>
      )}

      {items && items.length > 0 && (
        <ul className="cascade mt-8 border-t-4 border-asphalt">
          {items.map((item) => (
            <HistoryItem key={item.id} estimate={item} />
          ))}
        </ul>
      )}

      <div role="alert">
        {error && <p className="mt-8 border-l-8 border-flame bg-asphalt px-5 py-4 text-white">{error.message}</p>}
      </div>

      {history.isLoadingError && (
        <button type="button" onClick={() => history.refetch()} className="btn btn-ghost btn-lg mt-8 ml-1 cursor-pointer">
          Réessayer
        </button>
      )}
      {history.hasNextPage && (
        <button
          type="button"
          disabled={history.isFetchingNextPage}
          onClick={() => history.fetchNextPage()}
          className="btn btn-ghost btn-lg mt-8 ml-1 cursor-pointer disabled:pointer-events-none"
        >
          {history.isFetchingNextPage && <Tire />}
          {history.isFetchingNextPage ? "Chargement…" : "Voir les précédentes"}
        </button>
      )}

      {/* Sur téléphone, le menu n'a pas la place pour ce bouton */}
      {items && (
        <p className="mt-10 sm:hidden">
          <LogoutButton className="min-h-11 font-semibold underline decoration-flame decoration-2 underline-offset-4" />
        </p>
      )}
    </div>
  );
}
