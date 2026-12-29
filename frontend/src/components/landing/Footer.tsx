import Link from "next/link";
<<<<<<< HEAD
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
          <h2 className="title mt-5 max-w-[14ch]">Prêt à estimer votre voiture&nbsp;?</h2>
        </div>
        <div className="flex flex-wrap items-center gap-4">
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
=======
import { LOGIN_PATH, REGISTER_PATH, SITE_NAME } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="band bg-asphalt py-14 text-white">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h2 className="title max-w-[20ch]">Une voiture à vendre ou à acheter&nbsp;?</h2>
        <div className="flex flex-wrap items-center gap-6">
          <Link href={REGISTER_PATH} className="rounded-md bg-sun px-5 py-3 font-semibold text-asphalt hover:bg-white">
            Créer un compte
          </Link>
          <Link href={LOGIN_PATH} className="py-3 font-medium underline underline-offset-4">
            Se connecter
          </Link>
        </div>
      </div>
      <p className="mt-12 border-t border-white/25 pt-5 text-[15px] text-white/75">
        {SITE_NAME}. Projet académique. Données : « Vehicle dataset », CarDekho, Kaggle.
      </p>
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
    </footer>
  );
}
