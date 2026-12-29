const RESULTS: [string, number, string][] = [
  ["Toujours donner le prix médian", 268721, "268\u00a0721"],
  ["Notre modèle", 70002, "70\u00a0002"],
];

export default function Reliability() {
  return (
<<<<<<< HEAD
<<<<<<< HEAD
    <section id="fiabilite" className="band bg-asphalt py-16 text-white md:py-24">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div>
          <p className="font-display text-[clamp(5rem,13vw,10rem)] leading-[0.85] font-bold text-flame">
=======
    <section id="fiabilite" className="band bg-sun py-16 md:py-24">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div>
          <p className="font-display text-[clamp(5rem,13vw,10rem)] leading-[0.85] font-bold">
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
    <section id="fiabilite" className="band bg-asphalt py-16 text-white md:py-24">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div>
          <p data-reveal="wipe" className="font-display text-[clamp(5rem,13vw,10rem)] leading-[0.85] font-bold text-flame">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
            11,4&nbsp;%
          </p>
          <h2 data-reveal="rise" className="mt-5 max-w-[26ch] font-display text-3xl leading-tight font-bold">
            Une estimation sur deux tombe plus près que ça du prix affiché
          </h2>
          <p data-reveal="rise" className="mt-3 max-w-[50ch]">
            Mesuré sur 1&nbsp;385 annonces que le modèle n&apos;avait jamais vues.
          </p>
        </div>
        <div className="self-end">
          <h3 className="font-display text-2xl font-bold">Erreur moyenne, en roupies</h3>
          <ul className="mt-4 space-y-5">
<<<<<<< HEAD
<<<<<<< HEAD
            {RESULTS.map(([label, value, text], i) => (
=======
            {RESULTS.map(([label, value, text]) => (
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
            {RESULTS.map(([label, value, text], i) => (
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
              <li key={label}>
                <p className="flex justify-between gap-4 font-medium">
                  {label} <span className="tabular-nums">{text}</span>
                </p>
<<<<<<< HEAD
<<<<<<< HEAD
                <div className={`mt-1.5 h-9 ${i === 1 ? "bg-flame" : "bg-white"}`} style={{ width: `${(value / 268721) * 100}%` }} />
=======
                <div className="mt-1.5 h-9 bg-asphalt" style={{ width: `${(value / 268721) * 100}%` }} />
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
                <div data-reveal="grow" className={`mt-1.5 h-9 ${i === 1 ? "bg-flame" : "bg-white"}`} style={{ width: `${(value / 268721) * 100}%` }} />
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-[56ch]">
            L&apos;estimation est moins sûre pour les voitures très bon marché et
            pour les modèles rares ou de luxe. L&apos;état de la voiture
            n&apos;est pas pris en compte.
          </p>
        </div>
      </div>
    </section>
  );
}
