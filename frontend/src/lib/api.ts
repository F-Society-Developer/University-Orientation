import type {
  Account,
  CarDetails,
  CarOptions,
  Credentials,
  EmailCode,
  Estimate,
  EstimateRequest,
  Feedback,
  Registration,
} from "@/types/api";

/** Refus ou panne du backend, avec un message à afficher tel quel. */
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
export const verifyEmail = (data: EmailCode) => call("/auth/verify-email", data);
export const resendCode = (email: string) => call("/auth/resend-otp", { email });
export const login = (data: Credentials) => call("/auth/login", data);
export const logout = () => call("/auth/logout", {});
