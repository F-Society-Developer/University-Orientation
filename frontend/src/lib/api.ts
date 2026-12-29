export type CarOptions = {
  fuel: string[];
  seller_type: string[];
  transmission: string[];
  owner: string[];
  year_min: number;
  year_max: number;
};

export type CarDetails = {
  brand: string;
  model: string;
  listings: number;
  typical: { year: number; mileage: number; engine: number; max_power: number; seats: number };
  fuels: string[];
  transmissions: string[];
};

export type EstimateRequest = {
  brand: string;
  model: string;
  year: number;
  km_driven: number;
  fuel: string;
  seller_type: string;
  transmission: string;
  owner: string;
  mileage?: number;
  engine?: number;
  max_power?: number;
  seats?: number;
};

/** Les montants arrivent sous forme de texte (décimaux exacts). */
export type Estimate = {
  id: string;
  predicted_price: string;
  predicted_price_mga: string | null;
};

export type Feedback = { rating?: number; actual_price?: number; comment?: string };

async function call<T>(path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, body === undefined ? undefined : {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Connexion impossible. Vérifiez votre réseau, puis réessayez.");
  }

  const data = await response.json().catch(() => null);
  if (response.ok) return data as T;
  if (response.status === 401) {
    throw new Error("L'estimation sans compte n'est pas activée sur ce serveur.");
  }
  // FastAPI renvoie une liste quand la saisie est refusée, un texte sinon.
  if (typeof data?.detail === "string") throw new Error(data.detail);
  throw new Error(
    response.status === 422
      ? "Une valeur est hors limites. Vérifiez votre saisie."
      : "Une erreur est survenue. Réessayez dans un instant.",
  );
}

const brandPath = (brand: string) => `/catalog/brands/${encodeURIComponent(brand)}/models`;

export const getOptions = () => call<CarOptions>("/catalog/options");
export const getBrands = () => call<string[]>("/catalog/brands");
export const getModels = (brand: string) => call<string[]>(brandPath(brand));
export const getCar = (brand: string, model: string) =>
  call<CarDetails>(`${brandPath(brand)}/${encodeURIComponent(model)}`);
export const createEstimate = (data: EstimateRequest) => call<Estimate>("/predictions", data);
export const sendFeedback = (id: string, data: Feedback) =>
  call<Estimate>(`/predictions/${id}/feedback`, data);
