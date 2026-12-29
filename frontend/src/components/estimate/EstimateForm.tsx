"use client";

import { useRef, useState, type FormEvent } from "react";
import Choices from "@/components/estimate/Choices";
import Progress from "@/components/estimate/Progress";
import Result from "@/components/estimate/Result";
import { TireLoader } from "@/components/Tire";
import Gauge from "@/components/landing/Gauge";
import { describeCar, FUELS, GEARBOXES, OWNERS, SELLERS } from "@/lib/car";
import { useBrands, useCar, useCreateEstimate, useModels, useOptions } from "@/lib/queries";
import { formatNumber } from "@/lib/site";

const STEPS = ["La voiture", "Le compteur", "La fiche technique", "Le prix"];

const KM_MAX = 300_000;
const KM_SCALE = { min: 0, max: KM_MAX, major: 50_000, minor: 10_000 };

// Limites acceptées par l'API.
const TECHNICAL = [
  { key: "engine", label: "Cylindrée", unit: "cm³", min: 500, max: 7000, step: 1 },
  { key: "max_power", label: "Puissance", unit: "ch", min: 20, max: 700, step: "any" },
  { key: "mileage", label: "Consommation", unit: "km par litre", min: 5, max: 50, step: "any" },
  { key: "seats", label: "Places", unit: "avec le conducteur", min: 2, max: 14, step: 1 },
] as const;

const EMPTY_SHEET = { engine: "", max_power: "", mileage: "", seats: "" };

/** Valeurs connues dans l'ordre d'affichage voulu, puis les éventuelles nouvelles. */
function ordered(labels: Record<string, string>, values: string[]) {
  const known = Object.keys(labels).filter((key) => values.includes(key));
  return [...known, ...values.filter((value) => !(value in labels))];
}

export default function EstimateForm() {
  const [step, setStep] = useState(0);
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [chosenFuel, setFuel] = useState("");
  const [chosenTransmission, setTransmission] = useState("");
  const [chosenYear, setYear] = useState<number | null>(null);
  const [km, setKm] = useState(60_000);
  const [owner, setOwner] = useState("First Owner");
  const [seller, setSeller] = useState("Individual");
  const [sheet, setSheet] = useState(EMPTY_SHEET);
  const heading = useRef<HTMLHeadingElement>(null);

  const optionsQuery = useOptions();
  const brandsQuery = useBrands();
  const modelsQuery = useModels(brand);
  const carQuery = useCar(brand, model);
  const estimate = useCreateEstimate();

  const options = optionsQuery.data;
  const brands = brandsQuery.data;
  const models = modelsQuery.data;
  const car = carQuery.data;
  const failed = [optionsQuery, brandsQuery, modelsQuery, carQuery].filter((query) => query.isError);
  const error = failed[0]?.error ?? estimate.error;

  // Sans choix de la personne : la seule valeur possible, ou l'année habituelle du modèle.
  const only = (values?: string[]) => (values?.length === 1 ? values[0] : "");
  const fuel = chosenFuel || only(car?.fuels);
  const transmission = chosenTransmission || only(car?.transmissions);
  const year = chosenYear ?? Math.round(car?.typical.year ?? 2015);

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

  function chooseModel(value: string) {
    setModel(value);
    setFuel("");
    setTransmission("");
    setYear(null);
    setSheet(EMPTY_SHEET);
  }

  function chooseBrand(value: string) {
    setBrand(value);
    chooseModel("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (step < 2) return goTo(step + 1);

    const technical = Object.fromEntries(
      Object.entries(sheet)
        .filter(([, value]) => value !== "")
        .map(([key, value]) => [key, Number(value)]),
    );
    estimate.mutate(
      { brand, model, year, km_driven: km, fuel, seller_type: seller, transmission, owner, ...technical },
      { onSuccess: () => show(3) },
    );
  }

  function restart() {
    chooseBrand("");
    setKm(60_000);
    setOwner("First Owner");
    setSeller("Individual");
    estimate.reset();
    show(0);
  }

  const title = (text: string) => (
    <h1 ref={heading} tabIndex={-1} className="title outline-none!" style={{ boxShadow: "none" }}>
      {text}
    </h1>
  );

  return (
    <div className="mx-auto max-w-[960px]">
      <Progress steps={STEPS} current={step} onSelect={goTo} />

      {step === 3 && estimate.data ? (
        <div className="mt-10">
          {title("Le prix de votre voiture")}
          <Result
            key={estimate.data.id}
            estimate={estimate.data}
            car={`${brand} ${model}`}
            facts={describeCar({ year, km_driven: km, fuel, transmission, owner })}
            rare={car !== undefined && car.listings < 10}
            onEdit={() => goTo(1)}
            onRestart={restart}
          />
        </div>
      ) : (
        <form onSubmit={submit} className="mt-10">
          {step === 0 && (
            <>
              {title("Quelle voiture ?")}
              {(optionsQuery.isLoading || brandsQuery.isLoading) && <TireLoader text="Chargement des marques…" />}
              <div hidden={!options || !brands} className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                <label className="font-display text-xl font-bold">
                  Marque
                  <select
                    className="field"
                    value={brand}
                    required
                    onChange={(event) => chooseBrand(event.target.value)}
                  >
                    <option value="">Choisir une marque</option>
                    {brands?.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
                <label className="font-display text-xl font-bold">
                  Modèle
                  <select
                    className="field"
                    value={model}
                    required
                    disabled={!models}
                    onChange={(event) => chooseModel(event.target.value)}
                  >
                    <option value="">
                      {brand ? "Choisir un modèle" : "Choisir d'abord la marque"}
                    </option>
                    {models?.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
              </div>
              {modelsQuery.isLoading && <TireLoader text="Chargement des modèles…" />}
              {carQuery.isLoading && <TireLoader text="Chargement de la voiture…" />}
              {car && (
                <div className="mt-8 space-y-8">
                  <Choices legend="Carburant" name="fuel" values={ordered(FUELS, car.fuels)} labels={FUELS} value={fuel} onChange={setFuel} />
                  <Choices legend="Boîte de vitesses" name="transmission" values={ordered(GEARBOXES, car.transmissions)} labels={GEARBOXES} value={transmission} onChange={setTransmission} />
                  <p className="max-w-[60ch]">
                    Choix trouvés dans {car.listings > 1 ? `nos ${formatNumber(car.listings)} annonces` : "notre seule annonce"} de {brand} {model}.
                  </p>
                </div>
              )}
            </>
          )}

          {step === 1 && options && (
            <>
              {title("Son âge et ses kilomètres")}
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
                  value={km}
                  digits={6}
                  valueText={`${formatNumber(km)} km`}
                  formatTick={(v) => String(v / 1000)}
                  onChange={setKm}
                />
                <Gauge
                  id="year"
                  label="Année"
                  unit="année"
                  scale={{ min: 1980, max: options.year_max, major: 5, minor: 1 }}
                  min={options.year_min}
                  max={options.year_max}
                  step={1}
                  value={year}
                  digits={4}
                  valueText={String(year)}
                  formatTick={(v) => String(v).slice(2)}
                  onChange={setYear}
                />
              </div>
              <p className="mt-4 max-w-[70ch]">
                Nos annonces vont jusqu&apos;à {options.year_max}. Pour une voiture plus récente, gardez {options.year_max} : le prix réel sera sans doute plus élevé.
              </p>
              <div className="mt-8 space-y-8">
                <Choices legend="Propriétaires" name="owner" values={ordered(OWNERS, options.owner)} labels={OWNERS} value={owner} onChange={setOwner} />
                <Choices legend="Vendeur" name="seller" values={ordered(SELLERS, options.seller_type)} labels={SELLERS} value={seller} onChange={setSeller} />
              </div>
            </>
          )}

          {estimate.isPending && <TireLoader text="Calcul du prix…" />}

          {step === 2 && car && !estimate.isPending && (
            <>
              {title("La fiche technique")}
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
                      onChange={(event) => setSheet({ ...sheet, [key]: event.target.value })}
                    />
                  </label>
                ))}
              </div>
            </>
          )}

          <div role="alert">
            {error && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-l-8 border-flame bg-asphalt px-5 py-4 text-white">
                <p>{error.message}</p>
                {failed.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-light cursor-pointer"
                    onClick={() => failed.forEach((query) => query.refetch())}
                  >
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
            <button type="submit" disabled={estimate.isPending || (step === 0 && !car)} className="btn btn-primary btn-lg cursor-pointer disabled:pointer-events-none disabled:opacity-50">
              {step < 2 ? "Continuer" : "Voir le prix"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
