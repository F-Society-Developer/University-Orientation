import { useState } from "react";
import { useBrands, useCar, useModels, useOptions } from "@/hooks/useCatalog";
import { useCreateEstimate } from "@/hooks/useEstimates";
import type { EstimateValues } from "@/types/components";

const NEW_MODEL = {
  fuel: "",
  transmission: "",
  year: null,
  sheet: { engine: "", max_power: "", mileage: "", seats: "" },
};

const INITIAL: EstimateValues = {
  ...NEW_MODEL,
  brand: "",
  model: "",
  km: 60_000,
  owner: "First Owner",
  seller: "Individual",
};

/** Seule valeur possible, choisie d'office. */
const only = (values?: string[]) => (values?.length === 1 ? values[0] : "");

/** Saisie, catalogue et envoi du formulaire d'estimation. */
export function useEstimateForm() {
  const [chosen, setChosen] = useState(INITIAL);
  const { brand, model } = chosen;

  const options = useOptions();
  const brands = useBrands();
  const models = useModels(brand);
  const car = useCar(brand, model);
  const estimate = useCreateEstimate();
  const failed = [options, brands, models, car].filter((query) => query.isError);

  // Sans choix de la personne : la seule valeur possible, ou l'année habituelle du modèle.
  const values = {
    ...chosen,
    fuel: chosen.fuel || only(car.data?.fuels),
    transmission: chosen.transmission || only(car.data?.transmissions),
    year: chosen.year ?? Math.round(car.data?.typical.year ?? 2015),
  };

  const update = (changes: Partial<EstimateValues>) => setChosen((current) => ({ ...current, ...changes }));

  function send(onSuccess: () => void) {
    const { sheet, km, seller, ...rest } = values;
    const technical = Object.fromEntries(
      Object.entries(sheet)
        .filter(([, value]) => value !== "")
        .map(([key, value]) => [key, Number(value)]),
    );
    estimate.mutate({ ...rest, km_driven: km, seller_type: seller, ...technical }, { onSuccess });
  }

  return {
    values,
    options,
    brands,
    models,
    car,
    estimate,
    error: failed[0]?.error ?? estimate.error,
    /** Relance les chargements échoués ; absent si l'erreur vient d'ailleurs. */
    retry: failed.length > 0 ? () => failed.forEach((query) => query.refetch()) : undefined,
    update,
    chooseBrand: (name: string) => update({ ...NEW_MODEL, brand: name, model: "" }),
    chooseModel: (name: string) => update({ ...NEW_MODEL, model: name }),
    send,
    restart: () => {
      setChosen(INITIAL);
      estimate.reset();
    },
  };
}
