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
  input_snapshot: EstimateRequest;
  /** null si le calcul a échoué. */
  predicted_price: string | null;
  predicted_price_mga: string | null;
  feedback_rating: number | null;
  actual_price: string | null;
  created_at: string;
};

export type Feedback = { rating?: number; actual_price?: number; comment?: string };

export type Account = { email: string; first_name: string | null };

export type Registration = { email: string; password: string; first_name?: string; last_name?: string };

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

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
  // FastAPI renvoie une liste quand la saisie est refusée, un texte sinon.
  if (typeof data?.detail === "string") throw new ApiError(data.detail, response.status);
  throw new ApiError(
    response.status === 422
      ? "Une valeur n'est pas acceptée. Vérifiez votre saisie."
      : "Une erreur est survenue. Réessayez dans un instant.",
    response.status,
  );
}

const brandPath = (brand: string) => `/catalog/brands/${encodeURIComponent(brand)}/models`;

export const getOptions = () => call<CarOptions>("/catalog/options");
export const getBrands = () => call<string[]>("/catalog/brands");
export const getModels = (brand: string) => call<string[]>(brandPath(brand));
export const getCar = (brand: string, model: string) =>
  call<CarDetails>(`${brandPath(brand)}/${encodeURIComponent(model)}`);
export const createEstimate = (data: EstimateRequest) => call<Estimate>("/predictions", data);
/** Estimations du compte connecté, de la plus récente à la plus ancienne. */
export const getHistory = (limit: number, offset: number) =>
  call<Estimate[]>(`/predictions?limit=${limit}&offset=${offset}`);
export const sendFeedback = (id: string, data: Feedback) =>
  call<Estimate>(`/predictions/${id}/feedback`, data);

/** null pour un visiteur sans compte. */
export const getAccount = () => call<Account | null>("/auth/me");
export const register = (data: Registration) => call<Account>("/auth/register", data);
export const verifyEmail = (email: string, otp: string) => call("/auth/verify-email", { email, otp });
export const resendCode = (email: string) => call("/auth/resend-otp", { email });
export const login = (email: string, password: string) => call("/auth/login", { email, password });
export const logout = () => call("/auth/logout", {});
