import FeedbackForm from "@/components/estimate/FeedbackForm";
import type { Estimate } from "@/lib/api";
import { describeCar, thousands } from "@/lib/car";
import { formatNumber } from "@/lib/site";

const DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short" });

/** "L'estimation était 3 % au-dessus." */
function gap(estimated: number, actual: number) {
  const percent = Math.round((Math.abs(estimated - actual) / actual) * 100);
  if (percent === 0) return "L'estimation était juste.";
  return `L'estimation était ${formatNumber(percent)} % ${estimated > actual ? "au-dessus" : "en dessous"}.`;
}

type Props = { estimate: Estimate; onChange: (estimate: Estimate) => void };

export default function HistoryItem({ estimate, onChange }: Props) {
  const { input_snapshot: car, feedback_rating: rating } = estimate;
  const price = estimate.predicted_price === null ? null : Number(estimate.predicted_price);
  const actual = estimate.actual_price === null ? null : Number(estimate.actual_price);

  return (
    <li className="border-b-2 border-asphalt/20 py-6">
      <div className="grid gap-x-8 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h2 className="font-display text-3xl leading-tight font-bold">
            {car.brand} {car.model}
          </h2>
          <p className="mt-1">{describeCar(car)}</p>
          <p className="mt-1 text-[15px] text-asphalt/70">
            <time dateTime={estimate.created_at}>{DATE.format(new Date(estimate.created_at))}</time>
          </p>
        </div>
        {price === null ? (
          <p className="font-semibold sm:text-right">Le calcul a échoué</p>
        ) : (
          <div className="sm:text-right">
            <p className="font-display text-4xl leading-none font-bold tabular-nums">
              {thousands(price)} <span className="text-xl">roupies</span>
            </p>
            {estimate.predicted_price_mga && (
              <p className="mt-1.5">environ {thousands(Number(estimate.predicted_price_mga))} ariary</p>
            )}
          </div>
        )}
      </div>

      {rating !== null || actual !== null ? (
        <p className="mt-4 border-l-8 border-flame pl-4">
          {rating !== null && <>Votre note : {rating} sur 5. </>}
          {actual !== null && <>Prix réel : {formatNumber(actual)} roupies. </>}
          {actual !== null && price !== null && gap(price, actual)}
        </p>
      ) : (
        price !== null && (
          <details className="mt-3">
            <summary className="w-fit cursor-pointer py-2 font-semibold underline decoration-flame decoration-2 underline-offset-4">
              Noter et ajouter le prix réel
            </summary>
            <FeedbackForm id={estimate.id} onSent={onChange} />
          </details>
        )
      )}
    </li>
  );
}
