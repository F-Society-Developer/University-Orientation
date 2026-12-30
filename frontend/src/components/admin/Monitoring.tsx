"use client";

import QueryState, { ErrorMessage } from "@/components/space/QueryState";
import Tire from "@/components/Tire";
import { useMonitoring, useRunMonitoring } from "@/hooks/useAdmin";
import { decimal, DRIFT_LIMIT, FEATURES } from "@/lib/admin";
import { formatDay, formatMoment, formatNumber } from "@/lib/site";
import type { MonitoringRun } from "@/types/api";

export default function Monitoring() {
  const query = useMonitoring();
  const run = useRunMonitoring();

  return (
    <>
      <h1 className="title wipe">Surveillance</h1>
      <p className="rise mt-4 max-w-[62ch] text-lg">
        Un contrôle compare les voitures estimées ces 30 derniers jours avec celles de l&apos;entraînement. Si elles
        sont trop différentes, le modèle est moins fiable et doit être entraîné à nouveau.
      </p>
      <button type="button" disabled={run.isPending} onClick={() => run.mutate()} className="btn btn-primary mt-6 ml-1 cursor-pointer">
        {run.isPending && <Tire />}
        {run.isPending ? "Contrôle en cours…" : "Lancer un contrôle"}
      </button>
      <ErrorMessage error={run.error} />

      <QueryState query={query} text="Chargement des contrôles…" />
      {query.data?.length === 0 && <p className="mt-8 text-lg">Aucun contrôle pour le moment.</p>}
      {query.data && query.data.length > 0 && (
        <ul className="mt-8 border-t-4 border-ink">
          {query.data.map((item, i) => (
            <Check key={item.id} run={item} open={i === 0} />
          ))}
        </ul>
      )}
    </>
  );
}

function Check({ run, open }: { run: MonitoringRun; open: boolean }) {
  const changed = run.data_drift_detected || run.prediction_drift_detected;
  const features = Object.entries(run.feature_drift ?? {}).sort(([, a], [, b]) => b - a);

  return (
    <li className="border-b-2 border-ink/20 py-6">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div>
          <h2 className="font-display text-2xl leading-tight font-bold">Contrôle du {formatMoment(run.created_at)}</h2>
          <p>
            {formatNumber(run.sample_count)} estimations, du {formatDay(run.period_start)} au {formatDay(run.period_end)}
          </p>
        </div>
        <span className="tag" data-alert={changed}>{changed ? "Changement détecté" : "Rien à signaler"}</span>
      </div>
      <p className="mt-3">
        Voitures : {run.data_drift_detected ? "différentes de l'entraînement" : "semblables à l'entraînement"}. Prix
        estimés : {run.prediction_drift_detected ? "différents" : "semblables"}.
      </p>

      {features.length > 0 && (
        <details open={open} className="mt-2">
          <summary className="w-fit cursor-pointer py-2 font-semibold underline decoration-flame decoration-2 underline-offset-4">
            Détail par caractéristique
          </summary>
          <table className="mt-2 w-full max-w-[620px] text-left">
            <thead>
              <tr className="border-b-2 border-ink">
                <th scope="col" className="py-2 pr-4 font-semibold">Caractéristique</th>
                <th scope="col" className="py-2 pr-4 text-right font-semibold">Score</th>
                <th scope="col" className="py-2 font-semibold">Résultat</th>
              </tr>
            </thead>
            <tbody>
              {features.map(([name, score]) => (
                <tr key={name} className="border-b border-ink/20">
                  <td className="py-2 pr-4">{FEATURES[name] ?? name}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{decimal(score)}</td>
                  <td className="py-2">{score > DRIFT_LIMIT ? <strong>Changée</strong> : "Stable"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[15px] text-ink/70">Au-dessus de {decimal(DRIFT_LIMIT, 1)}, la répartition a changé (indice PSI).</p>
        </details>
      )}
      {run.report_uri?.startsWith("http") && (
        <a href={run.report_uri} target="_blank" rel="noreferrer" className="btn btn-ghost mt-4 ml-1">
          Ouvrir le rapport complet
        </a>
      )}
    </li>
  );
}
