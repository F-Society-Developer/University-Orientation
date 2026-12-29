"use client";

import { useState, type FormEvent } from "react";
import Choices from "@/components/estimate/Choices";
import { sendFeedback, type Estimate } from "@/lib/api";
import { formatNumber } from "@/lib/site";

// Écart constaté sur les annonces de test : 8 prix sur 10 sont dans cette fourchette.
const LOW = 0.78;
const HIGH = 1.27;

const RATINGS = ["1", "2", "3", "4", "5"];

const thousands = (value: number) => formatNumber(Math.round(value / 1000) * 1000);

type Props = {
  estimate: Estimate;
  car: string;
  facts: string[];
  rare: boolean;
  onEdit: () => void;
  onRestart: () => void;
};

export default function Result({ estimate, car, facts, rare, onEdit, onRestart }: Props) {
  const price = Number(estimate.predicted_price);

  return (
    <>
      <div className="mt-8 rounded-[36px] bg-asphalt px-5 py-12 text-center text-white md:rounded-[120px_120px_48px_48px] md:px-14">
        <p className="font-display text-3xl font-bold">{car}</p>
        <p className="mt-1 text-white/80">{facts.join(", ")}</p>
        <p className="mt-6 font-display text-[clamp(3.6rem,13vw,8rem)] leading-none font-bold text-flame tabular-nums">
          {thousands(price)}
        </p>
        <p className="text-xl">roupies indiennes</p>
        {estimate.predicted_price_mga && (
          <p className="mt-4 text-xl font-semibold">
            soit environ {thousands(Number(estimate.predicted_price_mga))} ariary
          </p>
        )}
        <p className="mx-auto mt-6 max-w-[46ch]">
          Huit fois sur dix, le prix affiché se situe entre {thousands(price * LOW)} et {thousands(price * HIGH)} roupies.
        </p>
        {rare && (
          <p className="mx-auto mt-3 max-w-[46ch]">
            Ce modèle est rare dans nos données : l&apos;estimation est moins sûre.
          </p>
        )}
      </div>

      <p className="mt-4 text-[15px]">
        Prix du marché indien, état de la voiture non pris en compte.
        {estimate.predicted_price_mga && (
          <>
            {" "}Taux de change :{" "}
            <a href="https://www.exchangerate-api.com" className="underline underline-offset-2">
              Rates By Exchange Rate API
            </a>
            .
          </>
        )}
      </p>

      <div className="mt-8 flex flex-wrap gap-4 pl-1">
        <button type="button" onClick={onRestart} className="btn btn-primary btn-lg cursor-pointer">
          Estimer une autre voiture
        </button>
        <button type="button" onClick={onEdit} className="btn btn-ghost btn-lg cursor-pointer">
          Modifier
        </button>
      </div>

      <FeedbackForm id={estimate.id} />
    </>
  );
}

function FeedbackForm({ id }: { id: string }) {
  const [rating, setRating] = useState("");
  const [actual, setActual] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setState("sending");
    try {
      await sendFeedback(id, {
        rating: Number(rating),
        actual_price: actual ? Number(actual) : undefined,
      });
      setState("sent");
    } catch (reason) {
      setState("idle");
      setError(reason instanceof Error ? reason.message : "Une erreur est survenue.");
    }
  }

  return (
    <section className="mt-14 border-t-4 border-asphalt pt-6">
      <h2 className="font-display text-3xl font-bold">Cette estimation vous paraît juste ?</h2>
      <div role="status">{state === "sent" && <p className="mt-3 text-lg">Merci, votre avis est enregistré.</p>}</div>
      {state !== "sent" && (
        <form onSubmit={submit} className="mt-5 space-y-6">
          <Choices legend="Note, de 1 (pas du tout) à 5 (tout à fait)" name="rating" values={RATINGS} value={rating} onChange={setRating} />
          <label className="block max-w-[420px] font-display text-xl font-bold">
            Prix réel <span className="font-sans text-base font-normal">(en roupies, facultatif)</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={999_999_999_999}
              step={1}
              value={actual}
              onChange={(event) => setActual(event.target.value)}
              className="mt-2 block h-13 w-full rounded-[5px] border-2 border-asphalt bg-white px-4 font-sans text-lg font-normal"
            />
          </label>
          <p role="alert" className="font-semibold empty:hidden">{error}</p>
          <button type="submit" disabled={state === "sending"} className="btn btn-ghost cursor-pointer disabled:opacity-50">
            {state === "sending" ? "Envoi…" : "Envoyer mon avis"}
          </button>
        </form>
      )}
    </section>
  );
}
