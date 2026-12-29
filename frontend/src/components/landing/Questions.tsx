const QUESTIONS = [
  ["Les prix sont-ils valables à Madagascar ?", "Non, pas directement. Le modèle a appris sur des annonces indiennes, jusqu'en 2020. Convertir le résultat en ariary donne un ordre de grandeur, pas le prix du marché malgache."],
  ["D'où viennent les données ?", "Du jeu de données public « Vehicle dataset » de CarDekho, publié sur Kaggle. Il reste 6 925 annonces après suppression des doublons."],
  ["Est-ce le prix de vente final ?", "Non. Le modèle apprend des prix affichés dans les annonces. Le prix négocié peut être différent."],
  ["Pourquoi le prix ne baisse-t-il pas toujours avec le kilométrage ?", "Le modèle suit les annonces qu'il a vues. Quand elles sont peu nombreuses pour une combinaison, l'estimation peut varier légèrement dans un sens inattendu."],
];

export default function Questions() {
  return (
    <section id="questions" className="band grid gap-x-16 gap-y-8 py-16 md:py-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <h2 data-reveal="wipe" className="title">À savoir avant de se fier au prix</h2>
      <div className="border-b-2 border-asphalt">
        {QUESTIONS.map(([question, answer], i) => (
          <details key={question} data-reveal="rise" open={i === 0} className="group border-t-2 border-asphalt">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold">
              {question}
<<<<<<< HEAD
<<<<<<< HEAD
              <span aria-hidden className="text-3xl leading-none text-flame group-open:rotate-45">+</span>
=======
              <span aria-hidden className="text-2xl leading-none group-open:rotate-45">+</span>
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
              <span aria-hidden className="text-3xl leading-none text-flame group-open:rotate-45">+</span>
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
            </summary>
            <p className="max-w-[62ch] pb-5">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
