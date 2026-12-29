import { formatNumber } from "@/lib/site";
import type { EstimateRequest } from "@/types/api";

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

/** Valeurs connues dans l'ordre d'affichage voulu, puis les éventuelles nouvelles. */
export function ordered(labels: Record<string, string>, values: string[]) {
  const known = Object.keys(labels).filter((key) => values.includes(key));
  return [...known, ...values.filter((value) => !(value in labels))];
}

/** "2017, 45 000 km, Diesel, boîte manuelle, 1re main" */
export function describeCar(car: Pick<EstimateRequest, "year" | "km_driven" | "fuel" | "transmission" | "owner">) {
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
