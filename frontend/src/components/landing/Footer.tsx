import Link from "next/link";
import Farewell from "@/components/landing/Farewell";
import SiteFooter from "@/components/layout/SiteFooter";
import { ESTIMATE_PATH, REGISTER_PATH } from "@/lib/site";

/** Pied de page du landing : la scène d'adieu, puis les liens du site. */
export default function Footer() {
  return (
    <footer>
      <div className="farewell band pt-14 pb-6">
        <Farewell />
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
          <h2 className="title max-w-[20ch]">Prêt à estimer votre voiture&nbsp;?</h2>
          <div className="flex flex-wrap items-center gap-4">
            <Link href={ESTIMATE_PATH} className="btn btn-dark btn-lg">
              Estimer une voiture
            </Link>
            <Link href={REGISTER_PATH} className="btn btn-ghost btn-lg">
              Créer un compte
            </Link>
          </div>
        </div>
      </div>
      <SiteFooter />
    </footer>
  );
}
