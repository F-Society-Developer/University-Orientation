"use client";

import { useState } from "react";
import Gauge from "@/components/landing/Gauge";
import data from "@/data/estimates.json";
import { formatNumber } from "@/lib/site";

const KM_SCALE = { min: 0, max: 160_000, major: 20_000, minor: 10_000 };
const YEAR_SCALE = { min: 2004, max: 2020, major: 2, minor: 1 };

export default function Demo() {
  const [index, setIndex] = useState(0);
  const [year, setYear] = useState(2015);
  const [km, setKm] = useState(60_000);

  const car = data.cars[index];
  const lastYear = car.firstYear + car.prices.length - 1;
  const shownYear = Math.min(Math.max(year, car.firstYear), lastYear);
  const price =
    car.prices[shownYear - car.firstYear][(km - data.firstKm) / data.stepKm];

  return (
    <section id="essai" className="band bg-white py-16 md:py-24">
<<<<<<< HEAD
      <h2 className="title text-center">Prenez le volant de l&apos;estimation</h2>
      <p className="mx-auto mt-4 max-w-[52ch] text-center text-lg">
=======
      <h2 data-reveal="wipe" className="title text-center">Prenez le volant de l&apos;estimation</h2>
      <p data-reveal="rise" className="mx-auto mt-4 max-w-[52ch] text-center text-lg">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
        Choisissez un modèle, puis tournez les aiguilles ou tapez une valeur dans
        les compteurs : le prix change au tableau de bord.
      </p>

<<<<<<< HEAD
      <fieldset className="mt-8">
=======
      <fieldset data-reveal="rise" className="mt-8">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
        <legend className="sr-only">Modèle</legend>
        <div className="flex flex-wrap justify-center gap-4">
          {data.cars.map((item, i) => (
            <label key={item.name} className="btn btn-ghost cursor-pointer">
              <input
                type="radio"
                name="car"
                className="sr-only"
                checked={i === index}
                onChange={() => setIndex(i)}
              />
              {item.name}
            </label>
          ))}
        </div>
      </fieldset>

<<<<<<< HEAD
      <div className="mt-10 grid items-center gap-x-6 gap-y-10 rounded-[36px] bg-asphalt px-5 py-10 text-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,1fr)] lg:rounded-[140px_140px_48px_48px] lg:px-12 lg:py-12">
=======
      <div data-reveal="rise" className="mt-10 grid items-center gap-x-6 gap-y-10 rounded-[36px] bg-asphalt px-5 py-10 text-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,1fr)] lg:rounded-[140px_140px_48px_48px] lg:px-12 lg:py-12">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
        <div className="lg:order-2">
          <output htmlFor="km year" className="block text-center">
            <span className="block font-display text-2xl font-bold">{car.name}</span>
            <span className="mt-2 block font-display text-[clamp(3.6rem,6.2vw,5.3rem)] leading-none font-bold text-flame tabular-nums">
              {formatNumber(price)}
            </span>
            <span className="block text-lg">roupies</span>
          </output>
          <p className="mx-auto mt-5 max-w-[34ch] text-center text-[15px] text-white/75">
            {car.detail}, première main. Prix du marché indien.
          </p>
        </div>
        <div className="lg:order-1">
          <Gauge
            id="km"
            label="Kilométrage"
            unit="× 1 000 km"
            scale={KM_SCALE}
            min={data.firstKm}
            max={data.firstKm + data.stepKm * (car.prices[0].length - 1)}
            step={data.stepKm}
            value={km}
            digits={6}
            valueText={`${formatNumber(km)} km`}
            formatTick={(v) => String(v / 1000)}
            onChange={setKm}
          />
        </div>
        <div className="lg:order-3">
          <Gauge
            id="year"
            label="Année"
            unit="année"
            scale={YEAR_SCALE}
            min={car.firstYear}
            max={lastYear}
            step={1}
            value={shownYear}
            digits={4}
            valueText={String(shownYear)}
            formatTick={(v) => String(v).slice(2)}
            onChange={setYear}
          />
        </div>
      </div>
    </section>
  );
}
