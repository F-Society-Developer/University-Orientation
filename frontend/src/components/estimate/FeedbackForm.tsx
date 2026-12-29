"use client";

import { useState, type FormEvent } from "react";
import Tire from "@/components/Tire";
import Choices from "@/components/estimate/Choices";
import { useSendFeedback } from "@/hooks/useEstimates";

const RATINGS = ["1", "2", "3", "4", "5"];

/** Note et prix réel d'une estimation : un seul envoi possible. */
export default function FeedbackForm({ id }: { id: string }) {
  const [rating, setRating] = useState("");
  const [actual, setActual] = useState("");
  const feedback = useSendFeedback(id);

  function submit(event: FormEvent) {
    event.preventDefault();
    feedback.mutate({ rating: Number(rating), actual_price: actual ? Number(actual) : undefined });
  }

  return (
    <>
      <div role="status">{feedback.isSuccess && <p className="mt-3 text-lg">Merci, votre avis est enregistré.</p>}</div>
      {!feedback.isSuccess && (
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
          <p role="alert" className="font-semibold empty:hidden">{feedback.error?.message}</p>
          <button type="submit" disabled={feedback.isPending} className="btn btn-ghost cursor-pointer disabled:pointer-events-none">
            {feedback.isPending && <Tire />}
            {feedback.isPending ? "Envoi…" : "Envoyer mon avis"}
          </button>
        </form>
      )}
    </>
  );
}
