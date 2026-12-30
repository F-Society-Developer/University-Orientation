import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { CONTACT_EMAIL } from "@/data/legal";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Confidentialité : ${SITE_NAME}` };

const SECTIONS = [
  {
    heading: "Sans compte",
    content: (
      <p>
        La voiture décrite, le prix estimé et votre avis sont enregistrés, sans votre nom ni votre e-mail. Évitez
        donc d&apos;écrire des informations personnelles dans les champs.
      </p>
    ),
  },
  {
    heading: "Avec un compte",
    content: (
      <>
        <p>Nous enregistrons :</p>
        <ul>
          <li>votre e-mail, et votre nom et prénom si vous les donnez ;</li>
          <li>votre mot de passe, sous une forme chiffrée qui ne permet pas de le relire ;</li>
          <li>vos estimations, vos notes et les prix réels que vous ajoutez.</li>
        </ul>
        <p>L&apos;e-mail sert à vous envoyer un code de vérification et à vous connecter. Vous seul voyez votre historique sur le site. Les administrateurs voient votre nom, votre e-mail et un journal des actions (connexions, estimations, avis) ; l&apos;équipe du projet a accès à la base de données.</p>
      </>
    ),
  },
  {
    heading: "Journal technique",
    content: (
      <p>
        Pour la sécurité, le serveur garde la date des inscriptions, des connexions et des estimations. Il garde aussi
        l&apos;adresse saisie quand une connexion est refusée.
      </p>
    ),
  },
  {
    heading: "Cookie",
    content: (
      <p>
        Un seul cookie, nommé « session », vous garde connecté pendant 60 minutes. Il disparaît quand vous vous
        déconnectez. Le choix du mode clair ou sombre reste dans votre navigateur. Le site n&apos;utilise ni publicité ni outil de mesure d&apos;audience.
      </p>
    ),
  },
  {
    heading: "Partage",
    content: (
      <p>
        Vos données ne sont pas vendues. Seul le service de messagerie qui envoie le code reçoit votre adresse.
      </p>
    ),
  },
  {
    heading: "Suppression",
    content: (
      <p>
        Vos données sont gardées tant que votre compte existe. Pour le faire supprimer avec vos estimations,
        {CONTACT_EMAIL ? (
          <>
            {" "}écrivez à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </>
        ) : (
          <> adressez-vous à l&apos;équipe du projet.</>
        )}{" "}
        Le journal technique est conservé.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return <LegalPage title="Confidentialité" intro="Ce que le site enregistre, et pourquoi." sections={SECTIONS} />;
}
