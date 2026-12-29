"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Tire from "@/components/Tire";
import { useAccountForm } from "@/hooks/useAccountForm";
import { ESTIMATE_PATH, LOGIN_PATH, REGISTER_PATH } from "@/lib/site";
import type { AccountMode } from "@/types/components";

const LABEL = "block font-display text-xl font-bold";
const HINT = "font-sans text-base font-normal";
const TEXT_BUTTON = "min-h-11 cursor-pointer font-semibold underline decoration-flame decoration-2 underline-offset-4";

export default function AccountForm({ mode }: { mode: AccountMode }) {
  const { fields, askCode, error, notice, busy, update, submit, sendNewCode, changeEmail } = useAccountForm(mode);
  const [visible, setVisible] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  // Nouvelle étape : le titre reçoit le focus.
  useEffect(() => {
    if (askCode) heading.current?.focus();
  }, [askCode]);

  const title = askCode ? "Vérifiez votre e-mail" : mode === "login" ? "Se connecter" : "Créer un compte";
  const action = askCode ? "Vérifier et entrer" : mode === "login" ? "Se connecter" : "Créer mon compte";

  return (
    <div className="mx-auto w-full max-w-[460px] py-6">
      <Link href="/" className="mb-5 inline-flex min-h-11 items-center gap-2 font-semibold">
        <svg viewBox="0 0 20 14" width="18" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
          <path d="M19 7H2M8 1L2 7l6 6" />
        </svg>
        Accueil
      </Link>
<<<<<<< HEAD
      <h1 ref={heading} tabIndex={-1} className="title outline-none!" style={{ boxShadow: "none" }}>
        {title}
      </h1>

      <form onSubmit={(event) => {
          event.preventDefault();
          submit();
        }} className="mt-6 space-y-5">
=======
      <h1 key={`title-${title}`} ref={heading} tabIndex={-1} className="title wipe outline-none!" style={{ boxShadow: "none" }}>
        {title}
      </h1>

      <form key={`form-${title}`} onSubmit={(event) => {
          event.preventDefault();
          submit();
        }} className="rise mt-6 space-y-5">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
        {askCode ? (
          <>
            <p className="text-lg">
              Entrez le code à 6 chiffres qui confirme l&apos;adresse <strong className="break-words">{fields.email}</strong>.
            </p>
            <label className={LABEL}>
              Code
              <input
                key="code"
                className="field font-display! text-3xl! font-bold! tracking-[0.35em]"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                title="6 chiffres"
                required
                value={fields.code}
                onChange={(event) => update({ code: event.target.value.replace(/\D/g, "").slice(0, 6) })}
              />
            </label>
          </>
        ) : (
          <>
            {mode === "register" && (
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={LABEL}>
                  Prénom <span className={HINT}>(facultatif)</span>
                  <input className="field" autoComplete="given-name" maxLength={100} value={fields.firstName} onChange={(event) => update({ firstName: event.target.value })} />
                </label>
                <label className={LABEL}>
                  Nom <span className={HINT}>(facultatif)</span>
                  <input className="field" autoComplete="family-name" maxLength={100} value={fields.lastName} onChange={(event) => update({ lastName: event.target.value })} />
                </label>
              </div>
            )}
            <label className={LABEL}>
              E-mail
              <input className="field" type="email" autoComplete="email" required value={fields.email} onChange={(event) => update({ email: event.target.value })} />
            </label>
            <div>
              <label className={LABEL}>
                Mot de passe {mode === "register" && <span className={HINT}>(8 caractères minimum)</span>}
                <input
                  className="field"
                  type={visible ? "text" : "password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  minLength={mode === "register" ? 8 : undefined}
                  maxLength={128}
                  value={fields.password}
                  onChange={(event) => update({ password: event.target.value })}
                />
              </label>
              <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2.5">
                <input type="checkbox" className="size-5 accent-flame" checked={visible} onChange={(event) => setVisible(event.target.checked)} />
                Afficher le mot de passe
              </label>
            </div>
          </>
        )}

        <p role="status" className="font-medium empty:hidden">{notice}</p>
        <p role="alert" className="border-l-8 border-flame bg-asphalt px-4 py-3 text-white empty:hidden">{error}</p>

        <button type="submit" disabled={busy} className="btn btn-primary btn-lg ml-1 cursor-pointer disabled:pointer-events-none">
          {busy && <Tire />}
          {busy ? "Un instant…" : action}
        </button>
      </form>

      {askCode ? (
        <div className="mt-6 flex flex-wrap gap-x-7">
          <button
            type="button"
            disabled={busy}
            className={TEXT_BUTTON}
            onClick={sendNewCode}
          >
            Recevoir un nouveau code
          </button>
          <button
            type="button"
            className={TEXT_BUTTON}
            onClick={changeEmail}
          >
            Changer d&apos;adresse
          </button>
        </div>
      ) : (
        <div className="mt-6">
          <p>
            {mode === "login" ? "Pas encore de compte ? " : "Déjà inscrit ? "}
            <Link href={mode === "login" ? REGISTER_PATH : LOGIN_PATH} className={TEXT_BUTTON}>
              {mode === "login" ? "Créer un compte" : "Se connecter"}
            </Link>
          </p>
          <p className="mt-2">
            <Link href={ESTIMATE_PATH} className={TEXT_BUTTON}>
              Essayer sans compte
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
