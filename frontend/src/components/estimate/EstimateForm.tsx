"use client";

import { useRef, useState, type FormEvent } from "react";
import CarStep from "@/components/estimate/CarStep";
import Progress from "@/components/estimate/Progress";
import Result from "@/components/estimate/Result";
import TechnicalStep from "@/components/estimate/TechnicalStep";
import UsageStep from "@/components/estimate/UsageStep";
import { TireLoader } from "@/components/Tire";
import { useEstimateForm } from "@/hooks/useEstimateForm";
import { describeCar } from "@/lib/car";

const STEPS = ["La voiture", "Le compteur", "La fiche technique", "Le prix"];
const TITLES = ["Quelle voiture ?", "Son âge et ses kilomètres", "La fiche technique", "Le prix de votre voiture"];
const RESULT = 3;

/** En dessous, l'estimation est signalée comme moins sûre. */
const FEW_LISTINGS = 10;

export default function EstimateForm() {
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useEstimateForm();
  const { values, estimate, error } = form;
  const car = form.car.data;

  function show(next: number) {
    setStep(next);
    // Le titre de l'étape reçoit le focus : lecteurs d'écran et clavier repartent du haut.
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    });
  }

  function goTo(next: number) {
    if (estimate.isError) estimate.reset();
    show(next);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (step < RESULT - 1) goTo(step + 1);
    else form.send(() => show(RESULT));
  }

  function restart() {
    form.restart();
    show(0);
  }

  const title = !estimate.isPending && (
<<<<<<< HEAD
    <h1 ref={heading} tabIndex={-1} className="title outline-none!" style={{ boxShadow: "none" }}>
=======
    <h1 key={`title-${step}`} ref={heading} tabIndex={-1} className="title wipe outline-none!" style={{ boxShadow: "none" }}>
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
      {TITLES[step]}
    </h1>
  );

  return (
    <div className="mx-auto max-w-[960px]">
      <Progress steps={STEPS} current={step} onSelect={goTo} />

      {step === RESULT && estimate.data ? (
        <div className="mt-10">
          {title}
          <Result
            key={estimate.data.id}
            estimate={estimate.data}
            car={`${values.brand} ${values.model}`}
            facts={describeCar({ ...values, km_driven: values.km })}
            rare={car !== undefined && car.listings < FEW_LISTINGS}
            onEdit={() => goTo(1)}
            onRestart={restart}
          />
        </div>
      ) : (
        <form onSubmit={submit} className="mt-10">
          {title}
<<<<<<< HEAD
          {step === 0 && <CarStep form={form} />}
          {step === 1 && <UsageStep form={form} />}
          {step === 2 && !estimate.isPending && <TechnicalStep form={form} />}
=======
          {!estimate.isPending && (
            <div key={`step-${step}`} className="rise">
              {step === 0 && <CarStep form={form} />}
              {step === 1 && <UsageStep form={form} />}
              {step === 2 && <TechnicalStep form={form} />}
            </div>
          )}
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
          {estimate.isPending && <TireLoader text="Calcul du prix…" />}

          <div role="alert">
            {error && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-l-8 border-flame bg-asphalt px-5 py-4 text-white">
                <p>{error.message}</p>
                {form.retry && (
                  <button type="button" className="btn btn-light cursor-pointer" onClick={form.retry}>
                    Réessayer
                  </button>
                )}
              </div>
            )}
          </div>

          <div hidden={estimate.isPending} className="mt-10 flex flex-wrap gap-4 pl-1">
            {step > 0 && (
              <button type="button" className="btn btn-ghost btn-lg cursor-pointer" onClick={() => goTo(step - 1)}>
                Retour
              </button>
            )}
            <button
              type="submit"
              disabled={estimate.isPending || !car}
              className="btn btn-primary btn-lg cursor-pointer disabled:pointer-events-none disabled:opacity-50"
            >
              {step < RESULT - 1 ? "Continuer" : "Voir le prix"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
