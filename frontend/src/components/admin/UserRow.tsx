"use client";

import ConfirmButton from "@/components/space/ConfirmButton";
import { ErrorMessage } from "@/components/space/QueryState";
import { useDeleteUser, useUpdateUser, useVerifyUser } from "@/hooks/useAdmin";
import { formatDay } from "@/lib/site";
import type { UserRowProps } from "@/types/components";

/** Un compte et les actions possibles. Un administrateur ne peut pas agir sur le sien. */
export default function UserRow({ user, self }: UserRowProps) {
  const update = useUpdateUser();
  const verify = useVerifyUser();
  const remove = useDeleteUser();
  const busy = update.isPending || verify.isPending || remove.isPending;
  const admin = user.role === "admin";
  const name = [user.first_name, user.last_name].filter(Boolean).join(" ");

  return (
    <li className="border-b-2 border-ink/20 py-5">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div className="min-w-0">
          <h2 className="font-display text-2xl leading-tight font-bold break-words">{name || user.email}</h2>
          <p className="break-words">
            {name && <>{user.email}, </>}
            inscription le {formatDay(user.created_at)}
          </p>
        </div>
        <p className="flex flex-wrap gap-2">
          <span className="tag">{admin ? "Administrateur" : "Client"}</span>
          {!user.is_active && <span className="tag" data-alert>Désactivé</span>}
          {!user.email_verified_at && <span className="tag" data-alert>E-mail non vérifié</span>}
        </p>
      </div>

      {self ? (
        <p className="mt-3 text-ink/70">C&apos;est votre compte.</p>
      ) : (
        <details className="mt-1">
          <summary className="w-fit cursor-pointer py-2 font-semibold underline decoration-flame decoration-2 underline-offset-4">
            Gérer <span className="sr-only">{user.email}</span>
          </summary>
          <div className="mt-3 flex flex-wrap gap-4 pl-1">
            {!user.email_verified_at && (
              <button type="button" disabled={busy} onClick={() => verify.mutate(user.id)} className="btn btn-ghost cursor-pointer">
                Valider l&apos;e-mail
              </button>
            )}
            <ConfirmButton
              key={`role-${user.role}`}
              label={admin ? "Retirer les droits d'administrateur" : "Nommer administrateur"}
              question={
                admin
                  ? `${user.email} n'aura plus accès à l'administration.`
                  : `${user.email} pourra gérer les comptes et les modèles.`
              }
              busy={busy}
              onConfirm={() => update.mutate({ id: user.id, role: admin ? "user" : "admin" })}
            />
            <ConfirmButton
              key={`active-${user.is_active}`}
              label={user.is_active ? "Désactiver" : "Réactiver"}
              question={
                user.is_active
                  ? `${user.email} ne pourra plus se connecter. Ses estimations sont gardées.`
                  : `${user.email} pourra de nouveau se connecter.`
              }
              busy={busy}
              onConfirm={() => update.mutate({ id: user.id, is_active: !user.is_active })}
            />
            <ConfirmButton
              label="Supprimer"
              question={`Le compte ${user.email} et ses estimations seront effacés définitivement.`}
              busy={busy}
              onConfirm={() => remove.mutate(user.id)}
            />
          </div>
        </details>
      )}
      <ErrorMessage error={update.error ?? verify.error ?? remove.error} />
    </li>
  );
}
