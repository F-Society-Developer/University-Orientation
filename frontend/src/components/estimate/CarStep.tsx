import Choices from "@/components/estimate/Choices";
import { TireLoader } from "@/components/Tire";
import { FUELS, GEARBOXES, ordered } from "@/lib/car";
import { formatNumber } from "@/lib/site";
import type { EstimateFormState } from "@/types/components";

/** Étape 1 : marque, modèle, carburant et boîte de vitesses. */
export default function CarStep({ form }: { form: EstimateFormState }) {
  const { values, options, brands, models, car, update, chooseBrand, chooseModel } = form;
  const { brand, model } = values;

  return (
    <>
      {(options.isLoading || brands.isLoading) && <TireLoader text="Chargement des marques…" />}
      <div hidden={!options.data || !brands.data} className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        <label className="font-display text-xl font-bold">
          Marque
          <select
            className="field"
            value={brand}
            required
            onChange={(event) => chooseBrand(event.target.value)}
          >
            <option value="">Choisir une marque</option>
            {brands.data?.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="font-display text-xl font-bold">
          Modèle
          <select
            className="field"
            value={model}
            required
            disabled={!models.data}
            onChange={(event) => chooseModel(event.target.value)}
          >
            <option value="">
              {brand ? "Choisir un modèle" : "Choisir d'abord la marque"}
            </option>
            {models.data?.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
      </div>
      {models.isLoading && <TireLoader text="Chargement des modèles…" />}
      {car.isLoading && <TireLoader text="Chargement de la voiture…" />}
      {car.data && (
        <div className="mt-8 space-y-8">
          <Choices legend="Carburant" name="fuel" values={ordered(FUELS, car.data.fuels)} labels={FUELS} value={values.fuel} onChange={(fuel) => update({ fuel })} />
          <Choices legend="Boîte de vitesses" name="transmission" values={ordered(GEARBOXES, car.data.transmissions)} labels={GEARBOXES} value={values.transmission} onChange={(transmission) => update({ transmission })} />
          <p className="max-w-[60ch]">
            Choix trouvés dans {car.data.listings > 1 ? `nos ${formatNumber(car.data.listings)} annonces` : "notre seule annonce"} de {brand} {model}.
          </p>
        </div>
      )}
    </>
  );
}
