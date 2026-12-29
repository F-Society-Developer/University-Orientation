import Choices from "@/components/estimate/Choices";
import Gauge from "@/components/landing/Gauge";
import { ordered, OWNERS, SELLERS } from "@/lib/car";
import { formatNumber } from "@/lib/site";
import type { EstimateFormState } from "@/types/components";

const KM_MAX = 300_000;
const KM_SCALE = { min: 0, max: KM_MAX, major: 50_000, minor: 10_000 };

/** Étape 2 : kilométrage, année, propriétaires et vendeur. */
export default function UsageStep({ form }: { form: EstimateFormState }) {
  const { values, update } = form;
  const options = form.options.data;
  if (!options) return null;

  return (
    <>
      <p className="mt-4 max-w-[60ch] text-lg">
        Tournez les aiguilles, ou cliquez sur un compteur pour taper la valeur exacte.
      </p>
      <div className="mt-8 grid gap-x-10 gap-y-12 rounded-[36px] bg-asphalt px-5 py-10 text-white md:grid-cols-2 md:rounded-[120px_120px_48px_48px] md:px-14">
        <Gauge
          id="km"
          label="Kilométrage"
          unit="× 1 000 km"
          scale={KM_SCALE}
          min={0}
          max={KM_MAX}
          step={1000}
          typedStep={1}
          value={values.km}
          digits={6}
          valueText={`${formatNumber(values.km)} km`}
          formatTick={(v) => String(v / 1000)}
          onChange={(km) => update({ km })}
        />
        <Gauge
          id="year"
          label="Année"
          unit="année"
          scale={{ min: 1980, max: options.year_max, major: 5, minor: 1 }}
          min={options.year_min}
          max={options.year_max}
          step={1}
          value={values.year}
          digits={4}
          valueText={String(values.year)}
          formatTick={(v) => String(v).slice(2)}
          onChange={(year) => update({ year })}
        />
      </div>
      <p className="mt-4 max-w-[70ch]">
        Nos annonces vont jusqu&apos;à {options.year_max}. Pour une voiture plus récente, gardez {options.year_max} : le prix réel sera sans doute plus élevé.
      </p>
      <div className="mt-8 space-y-8">
        <Choices legend="Propriétaires" name="owner" values={ordered(OWNERS, options.owner)} labels={OWNERS} value={values.owner} onChange={(owner) => update({ owner })} />
        <Choices legend="Vendeur" name="seller" values={ordered(SELLERS, options.seller_type)} labels={SELLERS} value={values.seller} onChange={(seller) => update({ seller })} />
      </div>
    </>
  );
}
