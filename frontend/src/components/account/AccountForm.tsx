"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Tire from "@/components/Tire";
import { ApiError } from "@/lib/api";
import { useAccount, useLogin, useRegister, useResendCode, useVerifyEmail } from "@/lib/queries";
import { ESTIMATE_PATH, LOGIN_PATH, REGISTER_PATH } from "@/lib/site";

const LABEL = "block font-display text-xl font-bold";
const HINT = "font-sans text-base font-normal";
const TEXT_BUTTON = "min-h-11 cursor-pointer font-semibold underline decoration-flame decoration-2 underline-offset-4";

export default function AccountForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [askCode, setAskCode] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  const { data: account } = useAccount();
  const signIn = useLogin();
  const signUp = useRegister();
  const verify = useVerifyEmail();
  const resend = useResendCode();
  const busy = [signIn, signUp, verify, resend].some((action) => action.isPending);

  // Connecté, à l'instant ou avant d'arriver ici : place au formulaire d'estimation.
  useEffect(() => {
    if (account) router.replace(ESTIMATE_PATH);
  }, [account, router]);

  function clearMessages() {
    setError("");
    setNotice("");
  }

  const onError = (reason: Error) => setError(reason.message);

  function showCode(message: string) {
    setCode("");
    setAskCode(true);
    setNotice(message);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function enter() {
    signIn.mutate(
      { email, password },
      {
        onError: (reason) => {
          const unverified = reason instanceof ApiError && reason.status === 403 && reason.message.includes("non vérifiée");
          if (unverified) showCode("Votre adresse n'est pas encore vérifiée. Entrez le code reçu, ou demandez-en un nouveau.");
          else onError(reason);
        },
      },
    );
  }

  function createAccount() {
    signUp.mutate(
      { email, password, first_name: firstName.trim() || undefined, last_name: lastName.trim() || undefined },
      {
        onSuccess: () => showCode("Le code vient de partir par e-mail. Pensez à regarder dans les courriers indésirables."),
        onError: (reason) => {
          // Compte créé, mais le serveur n'a pas réussi à envoyer le code.
          const unsent = reason instanceof ApiError && reason.status === 503;
          if (unsent) showCode("Votre compte est créé, mais l'e-mail n'est pas parti. Demandez un nouveau code dans une minute.");
          else onError(reason);
        },
      },
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    clearMessages();
    if (askCode) verify.mutate({ email, otp: code }, { onSuccess: enter, onError });
    else if (mode === "login") enter();
    else createAccount();
  }

  function sendNewCode() {
    clearMessages();
    resend.mutate(email, {
      onSuccess: () => setNotice("Un nouveau code est envoyé. Pensez à regarder dans les courriers indésirables."),
      onError,
    });
  }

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
      <h1 ref={heading} tabIndex={-1} className="title outline-none!" style={{ boxShadow: "none" }}>
        {title}
      </h1>

      <form onSubmit={submit} className="mt-6 space-y-5">
        {askCode ? (
          <>
            <p className="text-lg">
              Entrez le code à 6 chiffres qui confirme l&apos;adresse <strong className="break-words">{email}</strong>.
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
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              />
            </label>
          </>
        ) : (
          <>
            {mode === "register" && (
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={LABEL}>
                  Prénom <span className={HINT}>(facultatif)</span>
                  <input className="field" autoComplete="given-name" maxLength={100} value={firstName} onChange={(event) => setFirstName(event.target.value)} />
                </label>
                <label className={LABEL}>
                  Nom <span className={HINT}>(facultatif)</span>
                  <input className="field" autoComplete="family-name" maxLength={100} value={lastName} onChange={(event) => setLastName(event.target.value)} />
                </label>
              </div>
            )}
            <label className={LABEL}>
              E-mail
              <input className="field" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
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
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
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
            onClick={() => {
              setAskCode(false);
              clearMessages();
            }}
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
