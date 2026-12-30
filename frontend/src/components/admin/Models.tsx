"use client";

import { useState } from "react";
import ConfirmButton from "@/components/space/ConfirmButton";
import QueryState, { ErrorMessage } from "@/components/space/QueryState";
import { useModelVersions, useSetModelStatus, useSyncModel } from "@/hooks/useAdmin";
import { decimal, MODEL_STATUSES } from "@/lib/admin";
import { formatMoment, formatNumber } from "@/lib/site";
import type { ModelStatus, ModelVersion } from "@/types/api";

export default function Models() {
  const query = useModelVersions();
  const sync = useSyncModel();

  return (
    <>
      <h1 className="title wipe">Modèles</h1>
      <p className="rise mt-4 max-w-[60ch] text-lg">
        Après un nouvel entraînement, redémarrez l&apos;API, puis mettez en service le fichier du modèle. La version
        précédente est archivée.
      </p>
      <div className="mt-6 flex flex-wrap gap-4 pl-1">
        <ConfirmButton
          label={sync.isPending ? "Mise en service…" : "Mettre en service le modèle entraîné"}
          question="Le fichier du modèle présent sur le serveur servira à toutes les estimations."
          busy={sync.isPending}
          className="btn btn-primary"
          onConfirm={() => sync.mutate()}
        />
      </div>
      <p role="status" className="mt-4 font-medium empty:hidden">
        {sync.isSuccess && "Le modèle entraîné est en production."}
      </p>
      <ErrorMessage error={sync.error} />

      <QueryState query={query} text="Chargement des modèles…" />
      {query.data?.length === 0 && <p className="mt-8 text-lg">Aucune version enregistrée.</p>}
      {query.data && query.data.length > 0 && (
        <ul className="mt-8 border-t-4 border-ink">
          {query.data.map((model) => (
            <ModelRow key={`${model.id}-${model.status}`} model={model} />
          ))}
        </ul>
      )}
    </>
  );
}

function ModelRow({ model }: { model: ModelVersion }) {
  const change = useSetModelStatus();
  const [status, setStatus] = useState<ModelStatus>(model.status);
  const { metrics } = model;
  const result = metrics?.resultats?.find(({ modele }) => modele === metrics.meilleur);

  return (
    <li className="border-b-2 border-ink/20 py-6">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div>
          <h2 className="font-display text-2xl leading-tight font-bold">{model.algorithm ?? model.name}</h2>
          <p>
            Version {model.version}, enregistrée le {formatMoment(model.created_at)}
          </p>
        </div>
        <span className="tag" data-alert={model.status === "production"}>{MODEL_STATUSES[model.status]}</span>
      </div>

      {result && (
        <dl className="mt-4 grid gap-x-10 gap-y-3 sm:grid-cols-3">
          <div>
            <dt className="text-ink/70">Erreur moyenne</dt>
            <dd className="text-lg font-semibold">{formatNumber(result.mae_test)} roupies</dd>
          </div>
          <div>
            <dt className="text-ink/70">Erreur médiane</dt>
            <dd className="text-lg font-semibold">{decimal(result.erreur_mediane_pct, 1)} %</dd>
          </div>
          <div>
            <dt className="text-ink/70">Variations de prix expliquées (R²)</dt>
            <dd className="text-lg font-semibold">{decimal(result.r2_test * 100, 1)} %</dd>
          </div>
        </dl>
      )}

      <form
        className="mt-5 flex flex-wrap items-end gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          change.mutate({ id: model.id, status });
        }}
      >
        <label className="font-semibold">
          Statut
          <select className="field mt-1! w-auto! min-w-[200px]" value={status} onChange={(event) => setStatus(event.target.value as ModelStatus)}>
            {Object.entries(MODEL_STATUSES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {status !== model.status && (
          <button type="submit" disabled={change.isPending} className="btn btn-ghost mb-0.5 cursor-pointer">
            {change.isPending ? "Un instant…" : "Appliquer"}
          </button>
        )}
      </form>
      {status !== model.status && (model.status === "production" || status === "production") && (
        <p className="mt-3 border-l-8 border-flame pl-4">
          {status === "production"
            ? "Les estimations ne marchent que si cette version est celle du fichier présent sur le serveur."
            : "Sans autre modèle en production, plus aucune estimation ne sera possible."}
        </p>
      )}
      <ErrorMessage error={change.error} />
    </li>
  );
}
