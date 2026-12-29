// Source : Car-Price-Prediction/models/metrics.json, en milliers de roupies.
const FACTORS: [string, number][] = [
  ["Année", 136.4],
  ["Puissance", 106.4],
  ["Cylindrée", 38.2],
  ["Boîte de vitesses", 13.7],
  ["Carburant", 11.9],
  ["Kilométrage", 11.9],
  ["Marque", 8.7],
];

export default function Factors() {
  return (
<<<<<<< HEAD
<<<<<<< HEAD
    <section id="facteurs" className="band grid gap-x-16 gap-y-8 py-16 md:py-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
=======
    <section className="band grid gap-x-16 gap-y-8 py-16 md:py-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
    <section id="facteurs" className="band grid gap-x-16 gap-y-8 py-16 md:py-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
      <div>
        <h2 data-reveal="wipe" className="title">L&apos;année et la puissance pèsent le plus lourd</h2>
        <p data-reveal="rise" className="mt-4 max-w-[48ch]">
          On brouille une information à la fois et on regarde de combien
          l&apos;erreur du modèle augmente. Plus la barre est longue, plus
          l&apos;information compte dans le prix estimé.
        </p>
      </div>
      <div>
        <ul className="space-y-2.5">
          {FACTORS.map(([label, value], i) => (
            <li key={label} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3">
              <span className="font-medium">{label}</span>
              <span className="flex items-center gap-2">
                <span
<<<<<<< HEAD
<<<<<<< HEAD
                  className={`h-7 rounded-r ${i < 2 ? "bg-flame" : "bg-asphalt"}`}
=======
                  className={`h-7 rounded-r ${i < 2 ? "bg-signal" : "bg-asphalt"}`}
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
=======
                  data-reveal="grow"
                  className={`h-7 rounded-r ${i < 2 ? "bg-flame" : "bg-asphalt"}`}
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
                  style={{ width: `${(value / 136.4) * 82}%` }}
                />
                <span className="tabular-nums">{value.toFixed(1).replace(".", ",")}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] text-neutral-600">
          Hausse de l&apos;erreur moyenne, en milliers de roupies.
        </p>
      </div>
    </section>
  );
}
