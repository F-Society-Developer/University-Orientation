import Link from "next/link";
import { LOGIN_PATH, REGISTER_PATH, SITE_NAME } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="band bg-asphalt py-14 text-white">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h2 className="title max-w-[20ch]">Une voiture à vendre ou à acheter&nbsp;?</h2>
        <div className="flex flex-wrap items-center gap-6">
          <Link href={REGISTER_PATH} className="btn btn-primary btn-lg text-asphalt hover:text-white">
            Créer un compte
          </Link>
          <Link href={LOGIN_PATH} className="btn btn-light btn-lg">
            Se connecter
          </Link>
        </div>
      </div>
      <p className="mt-12 border-t border-white/25 pt-5 text-[15px] text-white/75">
        {SITE_NAME}. Projet académique. Données : « Vehicle dataset », CarDekho, Kaggle.
      </p>
    </footer>
  );
}
