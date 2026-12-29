import Link from "next/link";
import Farewell from "@/components/landing/Farewell";
import { LOGIN_PATH, REGISTER_PATH, SITE_NAME } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="farewell band pt-14 pb-6">
      <Farewell />
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
        <h2 className="title max-w-[20ch]">Une voiture à vendre ou à acheter&nbsp;?</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Link href={REGISTER_PATH} className="btn btn-dark btn-lg">
            Créer un compte
          </Link>
          <Link href={LOGIN_PATH} className="btn btn-ghost btn-lg">
            Se connecter
          </Link>
        </div>
      </div>
      <p className="max-w-[44ch] text-[15px]">
        {SITE_NAME}. Projet académique. Données : « Vehicle dataset », CarDekho, Kaggle.
      </p>
    </footer>
  );
}
