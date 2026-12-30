"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useRef, useState, type PointerEvent } from "react";
import { HeadlightBeam, Headlights } from "@/components/landing/Headlights";
import { useScrollScene } from "@/hooks/useScrollScene";
import { nameScene } from "@/lib/heroScene";
import { ESTIMATE_PATH, REGISTER_PATH, SITE_NAME } from "@/lib/site";

const SIZE = { width: 1774, height: 887, sizes: "(min-width: 1200px) 1150px, 100vw" };

export default function Hero() {
  const [active, setActive] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useScrollScene(stage, nameScene);

  // La position passe par des variables CSS : aucun rendu React à chaque mouvement.
  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
    setActive(true);
  }

  return (
    <div ref={stage} className="hero-stage">
      <section className="hero flex flex-col items-center overflow-hidden bg-paper px-5 pt-6 text-center md:pt-2">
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
          <HeadlightBeam />
          <Image
            {...SIZE}
            src="/heroskeleton1.png"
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
            <Headlights />
          </div>
        </div>

        <div className="hero-texts">
          <p className="rise font-display text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight font-bold text-balance">
            Curieux de connaître le prix d&apos;une voiture&nbsp;? Ici, la réponse est rapide.
          </p>
          <p className="rise mx-auto mt-2 max-w-[52ch] text-lg [animation-delay:0.1s]">
            Estimez le prix de votre voiture d&apos;occasion avec un modèle entraîné
            sur 6&nbsp;925 annonces.
          </p>
          <div className="rise mt-5 flex flex-wrap justify-center gap-4 [animation-delay:0.2s]">
            <Link href={REGISTER_PATH} className="btn btn-primary btn-lg">
              Estimer ma voiture
              <svg viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                <path d="M1 7h17M12 1l6 6-6 6" />
              </svg>
            </Link>
            <Link href={ESTIMATE_PATH} className="btn btn-ghost btn-lg">
              Essayer sans compte
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
