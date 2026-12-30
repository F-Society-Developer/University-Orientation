import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccount, useLogin, useRegister, useResendCode, useVerifyEmail } from "@/hooks/useAccount";
import { ApiError } from "@/lib/api";
import { ADMIN_PATH, ESTIMATE_PATH } from "@/lib/site";
import type { AccountFields, AccountMode } from "@/types/components";

const EMPTY: AccountFields = { firstName: "", lastName: "", email: "", password: "", code: "" };

/** Connexion ou inscription, puis vérification de l'adresse par un code. */
export function useAccountForm(mode: AccountMode) {
  const router = useRouter();
  const [fields, setFields] = useState(EMPTY);
  const [askCode, setAskCode] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const { email, password, code } = fields;

  const { data: account } = useAccount();
  const signIn = useLogin();
  const signUp = useRegister();
  const verify = useVerifyEmail();
  const resend = useResendCode();

  // Connecté, à l'instant ou avant d'arriver ici : l'administration, ou le formulaire d'estimation.
  useEffect(() => {
    if (account) router.replace(account.role === "admin" ? ADMIN_PATH : ESTIMATE_PATH);
  }, [account, router]);

  const update = (changes: Partial<AccountFields>) => setFields((current) => ({ ...current, ...changes }));
  const onError = (reason: Error) => setError(reason.message);

  function clearMessages() {
    setError("");
    setNotice("");
  }

  function showCode(message: string) {
    update({ code: "" });
    setAskCode(true);
    setNotice(message);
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
      {
        email,
        password,
        first_name: fields.firstName.trim() || undefined,
        last_name: fields.lastName.trim() || undefined,
      },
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

  function submit() {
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

  function changeEmail() {
    clearMessages();
    setAskCode(false);
  }

  return {
    fields,
    askCode,
    error,
    notice,
    busy: [signIn, signUp, verify, resend].some((action) => action.isPending),
    update,
    submit,
    sendNewCode,
    changeEmail,
  };
}
