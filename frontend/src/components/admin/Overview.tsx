"use client";

import Link from "next/link";
import Counter from "@/components/space/Counter";
import QueryState from "@/components/space/QueryState";
import { useStats } from "@/hooks/useAdmin";
import { decimal } from "@/lib/admin";
import { formatMoment, formatNumber } from "@/lib/site";

export default function Overview() {
  const query = useStats();
  const stats = query.data;

  return (
    <>
      <h1 className="title wipe">Administration</h1>
      <QueryState query={query} text="Lecture des compteurs…" />
      {stats && (
        <>
          <dl className="dash rise mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-3">
            <Counter label="Comptes" value={stats.users_count} digits={5} />
            <Counter label="Estimations" value={stats.predictions.total} digits={5} />
            <Counter label="Calculs échoués" value={stats.predictions.failed} digits={5} />
          </dl>

          <section className="mt-12">
            <h2 className="font-display text-3xl font-bold">Qualité des estimations</h2>
            <dl className="mt-4 grid gap-x-10 gap-y-5 border-t-4 border-ink pt-5 sm:grid-cols-3">
              <Fact label="Écart avec les prix réels" value={stats.predictions.mean_absolute_error_pct} show={(v) => `${decimal(v, 1)} %`} />
              <Fact label="Note des utilisateurs" value={stats.predictions.average_rating} show={(v) => `${decimal(v, 1)} sur 5`} />
              <Fact label="Temps de calcul moyen" value={stats.predictions.average_latency_ms} show={(v) => `${formatNumber(v)} ms`} />
            </dl>
          </section>

          <div className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-2">
            <section>
              <h2 className="font-display text-3xl font-bold">Modèle en production</h2>
              <div className="mt-4 border-t-4 border-ink pt-5">
                {stats.production_model ? (
                  <p className="text-lg">
                    <strong>{stats.production_model.algorithm ?? stats.production_model.name}</strong>, version{" "}
                    {stats.production_model.version}
                  </p>
                ) : (
                  <p className="text-lg font-medium">Aucun modèle : les estimations sont arrêtées.</p>
                )}
                <Link href="/admin/modeles" className="btn btn-ghost mt-5 ml-1">
                  Gérer les modèles
                </Link>
              </div>
            </section>
            <section>
              <h2 className="font-display text-3xl font-bold">Surveillance</h2>
              <div className="mt-4 border-t-4 border-ink pt-5">
                <p className="text-lg">
                  {stats.latest_monitoring_run ? (
                    <>
                      <strong>
                        {stats.latest_monitoring_run.data_drift_detected || stats.latest_monitoring_run.prediction_drift_detected
                          ? "Changement détecté"
                          : "Rien à signaler"}
                      </strong>
                      , contrôle du {formatMoment(stats.latest_monitoring_run.created_at)}
                    </>
                  ) : (
                    "Aucun contrôle pour le moment."
                  )}
                </p>
                <Link href="/admin/surveillance" className="btn btn-ghost mt-5 ml-1">
                  Voir les contrôles
                </Link>
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}

function Fact({ label, value, show }: { label: string; value: number | null; show: (value: number) => string }) {
  return (
    <div>
      <dt className="text-ink/70">{label}</dt>
      <dd className="font-display text-3xl font-bold">{value === null ? "Pas encore connu" : show(value)}</dd>
    </div>
  );
}
