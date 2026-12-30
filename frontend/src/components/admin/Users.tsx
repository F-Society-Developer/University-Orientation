"use client";

import { useDeferredValue, useState } from "react";
import UserRow from "@/components/admin/UserRow";
import QueryState from "@/components/space/QueryState";
import { useAccount } from "@/hooks/useAccount";
import { useUsers } from "@/hooks/useAdmin";

export default function Users() {
  const [text, setText] = useState("");
  const query = useUsers(useDeferredValue(text.trim()));
  const { data: me } = useAccount();
  const users = query.data;

  return (
    <>
      <h1 className="title wipe">Comptes</h1>
      <label className="rise mt-6 block max-w-[480px] font-display text-xl font-bold">
        Rechercher
        <input
          type="search"
          className="field"
          placeholder="Nom ou e-mail"
          maxLength={255}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </label>

      <QueryState query={query} text="Chargement des comptes…" />

      {users && (
        <div aria-live="polite">
          {users.length === 0 ? (
            <p className="mt-8 text-lg">Aucun compte ne correspond.</p>
          ) : (
            <ul className="mt-8 border-t-4 border-ink">
              {users.map((user) => (
                <UserRow key={user.id} user={user} self={user.id === me?.id} />
              ))}
            </ul>
          )}
        </div>
      )}
      {query.hasNextPage && (
        <button
          type="button"
          disabled={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
          className="btn btn-ghost mt-8 ml-1 cursor-pointer"
        >
          {query.isFetchingNextPage ? "Chargement…" : "Voir les suivants"}
        </button>
      )}
    </>
  );
}
