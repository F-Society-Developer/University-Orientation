"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Tire, { TireLoader } from "@/components/Tire";
import { leave } from "@/components/account/AccountLinks";
import HistoryItem from "@/components/history/HistoryItem";
import { ApiError, getHistory, type Estimate } from "@/lib/api";
import { ESTIMATE_PATH, LOGIN_PATH, REGISTER_PATH } from "@/lib/site";

const PAGE = 10;

export default function History() {
  const [items, setItems] = useState<Estimate[] | null>(null);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; status?: number } | null>(null);

  // Une ligne de plus que la page : elle indique s'il en reste.
  function receive(known: Estimate[], next: Estimate[]) {
    const ids = new Set(known.map((item) => item.id));
    setItems([...known, ...next.slice(0, PAGE).filter((item) => !ids.has(item.id))]);
    setMore(next.length > PAGE);
  }

  function fail(reason: unknown) {
    setError({
      message: reason instanceof Error ? reason.message : "Une erreur est survenue.",
      status: reason instanceof ApiError ? reason.status : undefined,
    });
  }

  useEffect(() => {
    let active = true;
    getHistory(PAGE + 1, 0).then(
      (next) => active && receive([], next),
      (reason) => active && fail(reason),
    );
    return () => {
      active = false;
    };
  }, []);

  function load() {
    const known = items ?? [];
    setLoading(true);
    setError(null);
    getHistory(PAGE + 1, known.length)
      .then((next) => receive(known, next), fail)
      .finally(() => setLoading(false));
  }

  if (error?.status === 401) {
    return (
      <div className="mx-auto max-w-[960px]">
        <h1 className="title">Votre historique</h1>
        <p className="mt-4 max-w-[52ch] text-lg">
          Connectez-vous pour retrouver vos estimations. Celles faites sans compte n&apos;y figurent pas.
        </p>
        <div className="mt-8 flex flex-wrap gap-4 pl-1">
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
      <h1 className="title">Votre historique</h1>

      {!items && (!error || loading) && <TireLoader text="Chargement de vos estimations…" />}

      {items?.length === 0 && (
        <>
          <p className="mt-4 text-lg">Aucune estimation pour le moment.</p>
          <Link href={ESTIMATE_PATH} className="btn btn-primary btn-lg mt-8 ml-1">
            Estimer une voiture
          </Link>
        </>
      )}

      {items && items.length > 0 && (
        <ul className="mt-8 border-t-4 border-asphalt">
          {items.map((item) => (
            <HistoryItem
              key={item.id}
              estimate={item}
              onChange={(updated) => setItems(items.map((other) => (other.id === updated.id ? updated : other)))}
            />
          ))}
        </ul>
      )}

      <div role="alert">
        {error && !loading && (
          <p className="mt-8 border-l-8 border-flame bg-asphalt px-5 py-4 text-white">{error.message}</p>
        )}
      </div>

      {(more || (error && !items)) && (!loading || items) && (
        <button type="button" disabled={loading} onClick={load} className="btn btn-ghost btn-lg mt-8 ml-1 cursor-pointer disabled:pointer-events-none">
          {loading && <Tire />}
          {loading ? "Chargement…" : items ? "Voir les précédentes" : "Réessayer"}
        </button>
      )}

      {/* Sur téléphone, le menu n'a pas la place pour ce bouton */}
      {items && (
        <p className="mt-10 sm:hidden">
          <button type="button" onClick={leave} className="min-h-11 cursor-pointer font-semibold underline decoration-flame decoration-2 underline-offset-4">
            Se déconnecter
          </button>
        </p>
      )}
    </div>
  );
}
