import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { CONTACT_EMAIL, HOST, TEAM } from "@/data/legal";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Mentions légales : ${SITE_NAME}` };

const SECTIONS = [
  {
    heading: "Éditeur",
    content: (
      <>
        <p>{SITE_NAME} est un projet académique, sans but commercial.</p>
        {TEAM && <p>Réalisé par : {TEAM}.</p>}
        {CONTACT_EMAIL && (
          <p>
            Contact : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        )}
      </>
    ),
  },
  {
    heading: "Hébergement",
    content: HOST ? <p>{HOST}</p> : <p>Le site est en développement et n&apos;est pas encore hébergé publiquement.</p>,
  },
  {
    heading: "Données utilisées",
    content: (
      <p>
        Les estimations viennent d&apos;un modèle entraîné sur le{" "}
        <a href="https://www.kaggle.com/datasets/nehalbirla/vehicle-dataset-from-cardekho">«&nbsp;Vehicle dataset&nbsp;»</a>,
        des annonces du site indien CarDekho publiées sur Kaggle. Le taux de change vient de{" "}
        <a href="https://www.exchangerate-api.com">Rates By Exchange Rate API</a>.
      </p>
    ),
  },
  {
    heading: "Marques",
    content: (
      <p>
        Les marques et les modèles de voitures cités appartiennent à leurs propriétaires. {SITE_NAME} n&apos;est
        lié à aucun constructeur, ni à CarDekho.
      </p>
    ),
  },
];

export default function LegalNoticePage() {
  return <LegalPage title="Mentions légales" intro="Qui fait ce site, et d'où viennent ses données." sections={SECTIONS} />;
}
