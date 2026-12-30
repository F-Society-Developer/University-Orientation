"use client";

import { useState } from "react";
import QueryState from "@/components/space/QueryState";
import { useAuditEvents, useUserEmails } from "@/hooks/useAdmin";
import { describeChanges, EVENTS } from "@/lib/admin";
import { formatMoment } from "@/lib/site";

const STEP = 50;
const MOST = 500; // maximum accepté par le backend

export default function Journal() {
  const [limit, setLimit] = useState(STEP);
  const [type, setType] = useState("");
  const query = useAuditEvents(limit);
  const { data: emails } = useUserEmails();
  const events = query.data?.filter((event) => !type || event.event_type === type);
  const types = [...new Set(query.data?.map((event) => event.event_type))].sort((a, b) =>
    (EVENTS[a] ?? a).localeCompare(EVENTS[b] ?? b, "fr"),
  );

  const who = (id: string | null) => (id ? (emails?.get(id) ?? "Compte inconnu") : "Sans compte");

  return (
    <>
      <h1 className="title wipe">Journal</h1>
      <QueryState query={query} text="Chargement du journal…" />
      {events && (
        <>
          <label className="mt-6 block w-fit max-w-full font-semibold">
            Afficher
            <select className="field mt-1!" value={type} onChange={(event) => setType(event.target.value)}>
              <option value="">Tous les événements</option>
              {types.map((value) => (
                <option key={value} value={value}>
                  {EVENTS[value] ?? value}
                </option>
              ))}
            </select>
          </label>
          <ul className="mt-8 border-t-4 border-ink">
            {events.map((event) => {
              const about = event.entity_type === "user" && event.entity_id !== event.actor_user_id ? event.entity_id : null;
              const changes = describeChanges(event);
              return (
                <li key={event.id} className="grid gap-x-8 border-b-2 border-ink/20 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <p className="font-semibold">{EVENTS[event.event_type] ?? event.event_type}</p>
                    <p className="break-words">
                      {who(event.actor_user_id)}
                      {about && `, sur ${who(about)}`}
                      {changes && `, ${changes}`}
                    </p>
                  </div>
                  <time dateTime={event.created_at} className="text-[15px] text-ink/70">
                    {formatMoment(event.created_at)}
                  </time>
                </li>
              );
            })}
          </ul>
          {query.data!.length === limit && limit < MOST && (
            <button
              type="button"
              disabled={query.isFetching}
              onClick={() => setLimit(Math.min(MOST, limit * 2))}
              className="btn btn-ghost mt-8 ml-1 cursor-pointer"
            >
              {query.isFetching ? "Chargement…" : "Voir plus d'événements"}
            </button>
          )}
        </>
      )}
    </>
  );
}
