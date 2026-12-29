"use client";

<<<<<<< HEAD
import Image from "next/image";
import Link from "next/link";
import { Fragment, useState, type PointerEvent } from "react";
import { ESTIMATE_PATH, REGISTER_PATH, SITE_NAME } from "@/lib/site";

const SIZE = { width: 1774, height: 887, sizes: "(min-width: 1200px) 1150px, 100vw" };

export default function Hero() {
  const [active, setActive] = useState(false);

  // La position passe par des variables CSS : aucun rendu React à chaque mouvement.
  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
    setActive(true);
  }

  return (
    <section className="hero flex flex-col items-center overflow-hidden bg-white px-5 pt-6 pb-10 text-center md:min-h-[calc(100svh-70px)] md:justify-center md:pt-2">
      <h1 className="hero-name font-display font-bold text-flame uppercase">
        {SITE_NAME.split(" ").map((word, i) => (
          <Fragment key={word}>
            {i > 0 && " "}
            <span className="hero-word">
              <span style={{ animationDelay: `${0.1 + i * 0.25}s` }}>{word}</span>
            </span>
          </Fragment>
        ))}
      </h1>

      <div
        className="xray relative z-10 max-w-full"
        data-active={active}
        onPointerEnter={follow}
        onPointerDown={follow}
        onPointerMove={follow}
        onPointerLeave={() => setActive(false)}
        onPointerCancel={() => setActive(false)}
      >
        <Image
          {...SIZE}
          src="/hero%20skeleton.png"
          alt=""
          loading="eager"
          draggable={false}
          className="xray-skeleton absolute inset-0 h-full w-full"
        />
        <div className="xray-body relative">
          <Image
            {...SIZE}
            src="/hero.png"
            alt="Voiture de sport orange vue de trois quarts avant"
            preload
            draggable={false}
            className="h-auto w-full"
          />
          {/* Copies de l'image réduites à une jante, qui tournent à l'arrivée */}
          {["wheel-front", "wheel-rear"].map((wheel) => (
            <div key={wheel} aria-hidden className={`wheel ${wheel}`}>
              <Image {...SIZE} src="/hero.png" alt="" loading="eager" draggable={false} className="h-full w-full" />
            </div>
          ))}
        </div>
      </div>

      <p className="font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight font-bold text-balance">
        Curieux de connaître le prix d&apos;une voiture&nbsp;? Ici, la réponse est rapide.
      </p>
      <p className="mt-2 max-w-[52ch] text-lg">
        Estimez le prix de votre voiture d&apos;occasion avec un modèle entraîné
        sur 6&nbsp;925 annonces.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-4">
        <Link href={REGISTER_PATH} className="btn btn-primary btn-lg">
          Estimer ma voiture
          <svg viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
            <path d="M1 7h17M12 1l6 6-6 6" />
          </svg>
        </Link>
        <Link href={ESTIMATE_PATH} className="btn btn-ghost btn-lg">
          Essayer sans compte
        </Link>
=======
import { useState } from "react";
import CarFront from "@/components/landing/CarFront";
import data from "@/data/estimates.json";
import { formatNumber } from "@/lib/site";

const COLORS = ["#d8321f", "#1f6fc4", "#e9e6df", "#2f7d5b"];
const FLAGS = Array.from({ length: 16 }, (_, i) => i);
const FLAG_COLORS = ["#c92a1b", "#ffffff", "#17181c"];

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [year, setYear] = useState(2015);
  const [km, setKm] = useState(60_000);

  const car = data.cars[index];
  const lastYear = car.firstYear + car.prices.length - 1;
  const shownYear = Math.min(Math.max(year, car.firstYear), lastYear);
  const price =
    car.prices[shownYear - car.firstYear][(km - data.firstKm) / data.stepKm];

  return (
    <section className="relative overflow-hidden bg-sun">
      <svg
        viewBox="0 0 1600 110"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden
        className="block h-16 w-full md:h-24"
      >
        <path d="M0 6Q800 84 1600 6" fill="none" stroke="#17181c" strokeWidth="3" />
        {FLAGS.map((i) => {
          const x = i * 100 + 20;
          const y = (at: number) => 6 + 156 * (at / 1600) * (1 - at / 1600);
          return (
            <path
              key={i}
              d={`M${x} ${y(x)}L${x + 60} ${y(x + 60)}L${x + 30} ${y(x + 30) + 54}Z`}
              fill={FLAG_COLORS[i % 3]}
            />
          );
        })}
      </svg>

      <div className="absolute inset-x-0 bottom-0 h-24 bg-tarmac md:h-32" aria-hidden />

      <div className="band relative grid items-end gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="pt-2 lg:pb-44">
          <h1 className="font-display text-[clamp(2.6rem,5.6vw,4.4rem)] leading-none font-bold text-balance">
            Combien vaut cette voiture d&apos;occasion&nbsp;?
          </h1>
          <p className="mt-4 max-w-[46ch] text-lg">
            Choisissez un modèle, une année et un kilométrage. Le prix vient
            d&apos;un modèle entraîné sur 6&nbsp;925 annonces.
          </p>

          <fieldset className="mt-6">
            <legend className="mb-2 font-semibold">Modèle</legend>
            <div className="flex flex-wrap gap-2">
              {data.cars.map((item, i) => (
                <label
                  key={item.name}
                  className="cursor-pointer rounded-md border-2 border-asphalt px-3.5 py-2 font-semibold has-checked:bg-asphalt has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-signal"
                >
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

          <div className="mt-5 grid gap-x-8 gap-y-2 sm:grid-cols-2">
            <div>
              <label htmlFor="year" className="flex justify-between font-semibold">
                Année <span>{shownYear}</span>
              </label>
              <input
                id="year"
                type="range"
                className="range"
                min={car.firstYear}
                max={lastYear}
                value={shownYear}
                onChange={(event) => setYear(Number(event.target.value))}
              />
            </div>
            <div>
              <label htmlFor="km" className="flex justify-between font-semibold">
                Kilométrage <span>{formatNumber(km)} km</span>
              </label>
              <input
                id="km"
                type="range"
                className="range"
                min={data.firstKm}
                max={data.firstKm + data.stepKm * (car.prices[0].length - 1)}
                step={data.stepKm}
                value={km}
                onChange={(event) => setKm(Number(event.target.value))}
              />
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[640px] pb-5">
          <CarFront color={COLORS[index]} price={formatNumber(price)} year={shownYear} />
          <p className="mt-2 text-center text-[15px] text-white">
            {car.detail}, première main. Prix du marché indien, en roupies.
          </p>
        </div>
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
      </div>
    </section>
  );
}
