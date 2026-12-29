// Données échangées avec le backend.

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

export type Credentials = { email: string; password: string };

export type Registration = Credentials & { first_name?: string; last_name?: string };

export type EmailCode = { email: string; otp: string };
