import type { EstimateFormState } from "@/types/components";

// Limites acceptées par l'API.
const TECHNICAL = [
  { key: "engine", label: "Cylindrée", unit: "cm³", min: 500, max: 7000, step: 1 },
  { key: "max_power", label: "Puissance", unit: "ch", min: 20, max: 700, step: "any" },
  { key: "mileage", label: "Consommation", unit: "km par litre", min: 5, max: 50, step: "any" },
  { key: "seats", label: "Places", unit: "avec le conducteur", min: 2, max: 14, step: 1 },
] as const;

/** Étape 3, facultative : la fiche technique. */
export default function TechnicalStep({ form }: { form: EstimateFormState }) {
  const { update } = form;
  const { brand, model, sheet } = form.values;
  const car = form.car.data;
  if (!car) return null;

  return (
    <>
      <p className="mt-4 max-w-[60ch] text-lg">
        Facultatif. Un champ laissé vide prend la valeur habituelle d&apos;une {brand} {model}, affichée en gris.
      </p>
      <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {TECHNICAL.map(({ key, label, unit, ...limits }) => (
          <label key={key} className="font-display text-xl font-bold">
            {label} <span className="font-sans text-base font-normal">({unit})</span>
            <input
              {...limits}
              type="number"
              inputMode="decimal"
              className="field"
              placeholder={String(Math.round(car.typical[key] * 10) / 10).replace(".", ",")}
              value={sheet[key]}
              onChange={(event) => update({ sheet: { ...sheet, [key]: event.target.value } })}
            />
          </label>
        ))}
      </div>
    </>
  );
}
