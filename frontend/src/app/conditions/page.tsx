import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Conditions d'utilisation : ${SITE_NAME}` };

const SECTIONS = [
  {
    heading: "Une estimation, pas une offre",
    content: (
      <p>
        Le site donne seulement une estimation : il ne vend et n&apos;achète aucune voiture. Le prix affiché est
        indicatif et ne remplace pas une expertise.
      </p>
    ),
  },
  {
    heading: "Ses limites",
    content: (
      <ul>
        <li>Le modèle a appris sur des annonces indiennes, jusqu&apos;en 2020.</li>
        <li>Une estimation sur deux s&apos;écarte de plus de 11,4&nbsp;% du prix affiché dans l&apos;annonce.</li>
        <li>L&apos;état de la voiture n&apos;est pas pris en compte.</li>
        <li>Le prix en ariary est une simple conversion. Il ne reflète pas le marché malgache.</li>
      </ul>
    ),
  },
  {
    heading: "Votre compte",
    content: (
      <p>
        Utilisez une adresse e-mail qui vous appartient et gardez votre mot de passe pour vous. Un compte utilisé
        pour perturber le site peut être désactivé.
      </p>
    ),
  },
  {
    heading: "Disponibilité",
    content: <p>Le site est un projet académique gratuit. Il peut changer ou s&apos;arrêter sans préavis.</p>,
  },
];

export default function TermsPage() {
  return <LegalPage title="Conditions d'utilisation" intro="Ce que vaut une estimation, et comment utiliser le site." sections={SECTIONS} />;
}
