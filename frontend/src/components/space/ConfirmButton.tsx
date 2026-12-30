"use client";

import { useState } from "react";
import type { ConfirmButtonProps } from "@/types/components";

/** Bouton qui demande confirmation sur place avant d'agir. */
export default function ConfirmButton({ label, question, busy, className = "btn btn-ghost", onConfirm }: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" disabled={busy} onClick={() => setAsking(true)} className={`cursor-pointer ${className}`}>
        {label}
      </button>
    );
  }

  return (
    <div role="group" aria-label={question} className="basis-full border-l-8 border-flame pl-4">
      <p className="font-medium">{question}</p>
      <div className="mt-3 flex flex-wrap gap-4 pl-1">
        <button
          type="button"
          onClick={() => {
            setAsking(false);
            onConfirm();
          }}
          className="btn btn-primary cursor-pointer"
        >
          {label}
        </button>
        {/* Le focus va sur « Annuler » : une touche Entrée de trop ne déclenche rien */}
        <button type="button" autoFocus onClick={() => setAsking(false)} className="btn btn-ghost cursor-pointer">
          Annuler
        </button>
      </div>
    </div>
  );
}
