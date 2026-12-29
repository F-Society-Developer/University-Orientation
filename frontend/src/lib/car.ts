import { formatNumber } from "@/lib/site";

// Libellés français des valeurs du modèle.
export const FUELS: Record<string, string> = { Petrol: "Essence", Diesel: "Diesel", CNG: "Gaz (CNG)", LPG: "Gaz (LPG)" };
export const GEARBOXES: Record<string, string> = { Manual: "Manuelle", Automatic: "Automatique" };
export const SELLERS: Record<string, string> = {
  Individual: "Particulier",
  Dealer: "Concessionnaire",
  "Trustmark Dealer": "Concessionnaire agréé",
};
export const OWNERS: Record<string, string> = {
  "First Owner": "1re main",
  "Second Owner": "2e main",
  "Third Owner": "3e main",
  "Fourth & Above Owner": "4e main ou plus",
  "Test Drive Car": "Voiture d'essai",
};

type Car = { year: number; km_driven: number; fuel: string; transmission: string; owner: string };

/** "2017, 45 000 km, Diesel, boîte manuelle, 1re main" */
export function describeCar(car: Car) {
  return [
    car.year,
    `${formatNumber(car.km_driven)} km`,
    FUELS[car.fuel] ?? car.fuel,
    `boîte ${(GEARBOXES[car.transmission] ?? car.transmission).toLowerCase()}`,
    OWNERS[car.owner] ?? car.owner,
  ].join(", ");
}

/** Arrondi au millier : au-delà, la précision serait trompeuse. */
export const thousands = (value: number) => formatNumber(Math.round(value / 1000) * 1000);
