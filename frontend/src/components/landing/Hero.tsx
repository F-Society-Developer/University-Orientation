"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type PointerEvent } from "react";
import { REGISTER_PATH } from "@/lib/site";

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
    <section className="flex flex-col items-center overflow-hidden bg-white px-5 pt-6 pb-10 text-center md:min-h-[calc(100svh-70px)] md:justify-center md:pt-2">
      <h1 className="font-display text-[clamp(2.6rem,6vw,5rem)] leading-none font-bold text-balance">
        Combien vaut votre voiture d&apos;occasion&nbsp;?
      </h1>

      <div
        className="xray relative w-full max-w-[min(1150px,calc((100svh-290px)*2))] max-md:max-w-none"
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
        <Image
          {...SIZE}
          src="/hero.png"
          alt="Voiture de sport orange vue de trois quarts avant"
          preload
          draggable={false}
          className="xray-body relative h-auto w-full"
        />
      </div>

      <p className="max-w-[52ch] text-lg">
        Un modèle entraîné sur 6&nbsp;925 annonces regarde l&apos;année, la
        puissance et dix autres détails pour estimer son prix.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link href={REGISTER_PATH} className="rounded-md bg-asphalt px-5 py-3 font-semibold text-white hover:bg-tarmac">
          Estimer ma voiture
        </Link>
        <a href="#essai" className="rounded-md border-2 border-asphalt px-5 py-2.5 font-semibold hover:bg-asphalt hover:text-white">
          Essayer sans compte
        </a>
      </div>
    </section>
  );
}
