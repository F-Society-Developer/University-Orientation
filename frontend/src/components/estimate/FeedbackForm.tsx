"use client";

import { useState, type FormEvent } from "react";
import Tire from "@/components/Tire";
import Choices from "@/components/estimate/Choices";
import { sendFeedback, type Estimate } from "@/lib/api";

const RATINGS = ["1", "2", "3", "4", "5"];

/** Note et prix réel d'une estimation : un seul envoi possible. */
export default function FeedbackForm({ id, onSent }: { id: string; onSent?: (estimate: Estimate) => void }) {
  const [rating, setRating] = useState("");
  const [actual, setActual] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setState("sending");
    try {
      const updated = await sendFeedback(id, {
        rating: Number(rating),
        actual_price: actual ? Number(actual) : undefined,
      });
      setState("sent");
      onSent?.(updated);
    } catch (reason) {
      setState("idle");
      setError(reason instanceof Error ? reason.message : "Une erreur est survenue.");
    }
  }

  return (
    <>
      <div role="status">{state === "sent" && <p className="mt-3 text-lg">Merci, votre avis est enregistré.</p>}</div>
      {state !== "sent" && (
        <form onSubmit={submit} className="mt-5 space-y-6">
          <Choices legend="Note, de 1 (pas du tout) à 5 (tout à fait)" name={`rating-${id}`} values={RATINGS} value={rating} onChange={setRating} />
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
              className="field"
            />
          </label>
          <p role="alert" className="font-semibold empty:hidden">{error}</p>
          <button type="submit" disabled={state === "sending"} className="btn btn-ghost cursor-pointer disabled:pointer-events-none">
            {state === "sending" && <Tire />}
            {state === "sending" ? "Envoi…" : "Envoyer mon avis"}
          </button>
        </form>
      )}
    </>
  );
}
