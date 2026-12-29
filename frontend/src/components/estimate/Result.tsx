import FeedbackForm from "@/components/estimate/FeedbackForm";
import { thousands } from "@/lib/car";
import type { ResultProps } from "@/types/components";

// Écart constaté sur les annonces de test : 8 prix sur 10 sont dans cette fourchette.
const LOW = 0.78;
const HIGH = 1.27;

export default function Result({ estimate, car, facts, rare, onEdit, onRestart }: ResultProps) {
  const price = Number(estimate.predicted_price);

  return (
    <>
<<<<<<< HEAD
      <div className="mt-8 rounded-[36px] bg-asphalt px-5 py-12 text-center text-white md:rounded-[120px_120px_48px_48px] md:px-14">
        <p className="font-display text-3xl font-bold">{car}</p>
        <p className="mt-1 text-white/80">{facts}</p>
        <p className="mt-6 font-display text-[clamp(3.6rem,13vw,8rem)] leading-none font-bold text-flame tabular-nums">
=======
      <div className="rise mt-8 rounded-[36px] bg-asphalt px-5 py-12 text-center text-white md:rounded-[120px_120px_48px_48px] md:px-14">
        <p className="font-display text-3xl font-bold">{car}</p>
        <p className="mt-1 text-white/80">{facts}</p>
        <p className="wipe mt-6 font-display text-[clamp(3.6rem,13vw,8rem)] leading-none font-bold text-flame tabular-nums [animation-delay:0.35s]">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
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

      <section className="mt-14 border-t-4 border-asphalt pt-6">
        <h2 className="font-display text-3xl font-bold">Cette estimation vous paraît juste ?</h2>
        <FeedbackForm id={estimate.id} />
      </section>
    </>
  );
}
