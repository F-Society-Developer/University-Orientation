import Odometer from "@/components/landing/Odometer";
import { formatNumber } from "@/lib/site";
import type { CounterProps } from "@/types/components";

/** Un chiffre du tableau de bord, sur un compteur à rouleaux. */
export default function Counter({ label, value, digits }: CounterProps) {
  return (
    <div>
      <dt className="font-display text-xl font-bold">{label}</dt>
      <dd className="mt-2">
        <span className="sr-only">{formatNumber(value)}</span>
        <span aria-hidden>
          <Odometer value={value} digits={Math.max(digits, String(value).length)} />
        </span>
      </dd>
    </div>
  );
}
