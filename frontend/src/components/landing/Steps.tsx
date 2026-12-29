import Link from "next/link";
import { REGISTER_PATH } from "@/lib/site";

const STEPS = [
  ["Décrivez la voiture", "Marque, modèle, année, kilométrage, carburant, boîte de vitesses, vendeur et nombre de propriétaires. La fiche technique est facultative."],
  ["Lisez le prix estimé", "Si vous ne connaissez pas la puissance ou la cylindrée, les valeurs habituelles du modèle sont utilisées."],
  ["Gardez et comparez", "Vos estimations restent dans votre historique. Vous pouvez y ajouter le prix réel et noter le résultat."],
];

export default function Steps() {
  return (
<<<<<<< HEAD
<<<<<<< HEAD
    <section id="etapes" className="band bg-flame py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="title max-w-[18ch]">Une estimation complète en trois étapes</h2>
        <Link href={REGISTER_PATH} className="btn btn-dark btn-lg">
=======
    <section id="etapes" className="band bg-asphalt py-16 text-white md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="title max-w-[18ch]">Une estimation complète en trois étapes</h2>
        <Link href={REGISTER_PATH} className="rounded-md bg-sun px-5 py-3 font-semibold text-asphalt hover:bg-white">
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
    <section id="etapes" className="band bg-flame py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 data-reveal="wipe" className="title max-w-[18ch]">Une estimation complète en trois étapes</h2>
        <Link href={REGISTER_PATH} className="btn btn-dark btn-lg">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
          Estimer ma voiture
        </Link>
      </div>
      <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
        {STEPS.map(([title, text]) => (
<<<<<<< HEAD
<<<<<<< HEAD
          <li key={title} className="border-t-4 border-asphalt pt-4">
            <h3 className="font-display text-2xl font-bold">{title}</h3>
            <p className="mt-2">{text}</p>
=======
          <li key={title} className="border-t-2 border-sun pt-4">
            <h3 className="font-display text-2xl font-bold">{title}</h3>
            <p className="mt-2 text-white/80">{text}</p>
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
          <li key={title} data-reveal="rise" className="border-t-4 border-asphalt pt-4">
            <h3 className="font-display text-2xl font-bold">{title}</h3>
            <p className="mt-2">{text}</p>
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
          </li>
        ))}
      </ol>
    </section>
  );
}
