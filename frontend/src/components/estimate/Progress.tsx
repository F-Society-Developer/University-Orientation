import TopCar from "@/components/landing/TopCar";

/** Route horizontale : la voiture avance d'une étape à l'autre. */
export default function Progress({
  steps,
  current,
  onSelect,
}: {
  steps: readonly string[];
  current: number;
  onSelect: (step: number) => void;
}) {
  const at = (i: number) => `${((i + 0.5) / steps.length) * 100}%`;

  return (
    <nav aria-label="Étapes">
      <div className="progress-road" aria-hidden>
        {steps.map((step, i) => (
          <span key={step} className="progress-stop" data-done={i <= current} style={{ left: at(i) }} />
        ))}
        <div className="progress-track" style={{ transform: `translateX(${at(current)})` }}>
          <TopCar className="progress-car" />
        </div>
      </div>
      <ol className="mt-2 flex text-center font-display text-base leading-tight font-bold sm:text-xl">
        {steps.map((step, i) => (
          <li key={step} className="flex-1 px-1" aria-current={i === current ? "step" : undefined}>
            {i < current ? (
              <button type="button" onClick={() => onSelect(i)} className="min-h-11 cursor-pointer underline decoration-flame decoration-3 underline-offset-4">
                {step}
              </button>
            ) : (
              <span className={`inline-flex min-h-11 items-center ${i > current ? "text-asphalt/65" : ""}`}>{step}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
