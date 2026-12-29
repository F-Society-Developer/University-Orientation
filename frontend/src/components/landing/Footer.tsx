import Link from "next/link";
import Farewell from "@/components/landing/Farewell";
import FooterLinks from "@/components/layout/FooterLinks";
import Logo from "@/components/layout/Logo";
import { CREDITS, ESTIMATE_PATH, REGISTER_PATH } from "@/lib/site";

/** Dernier écran du landing : la route se sépare, les liens du site sont dans le décor. */
export default function Footer() {
  return (
    <footer className="farewell band pt-10 pb-7">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
        <div>
          <Logo />
          <h2 data-reveal="wipe" className="title mt-5 max-w-[14ch]">Prêt à estimer votre voiture&nbsp;?</h2>
        </div>
        <div data-reveal="rise" className="flex flex-wrap items-center gap-4">
          <Link href={ESTIMATE_PATH} className="btn btn-dark btn-lg">
            Estimer une voiture
          </Link>
          <Link href={REGISTER_PATH} className="btn btn-ghost btn-lg">
            Créer un compte
          </Link>
        </div>
      </div>
      <Farewell />
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="w-full lg:w-[62%]">
          <FooterLinks />
        </div>
        <p className="text-[15px]">{CREDITS}</p>
      </div>
    </footer>
  );
}
