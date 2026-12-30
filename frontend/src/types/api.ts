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

export type Role = "user" | "admin";

export type Account = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  role: Role;
  is_active: boolean;
  /** null tant que l'adresse n'est pas vérifiée. */
  email_verified_at: string | null;
  created_at: string;
};

export type Credentials = { email: string; password: string };

export type Registration = Credentials & { first_name?: string; last_name?: string };

export type EmailCode = { email: string; otp: string };

// Administration

export type AccountChanges = { role?: Role; is_active?: boolean };

export type ModelStatus = "candidate" | "validated" | "production" | "rejected" | "archived";

export type ModelVersion = {
  id: string;
  name: string;
  version: string;
  algorithm: string | null;
  status: ModelStatus;
  training_type: string;
  /** Écrit par le script d'entraînement ; libre pour une version ajoutée à la main. */
  metrics: {
    meilleur?: string;
    nb_annonces?: number;
    resultats?: { modele: string; r2_test: number; mae_test: number; erreur_mediane_pct: number }[];
  } | null;
  created_at: string;
  deployed_at: string | null;
};

/** Comparaison des estimations récentes avec les données d'entraînement. */
export type MonitoringRun = {
  id: string;
  period_start: string;
  period_end: string;
  sample_count: number;
  data_drift_detected: boolean;
  prediction_drift_detected: boolean;
  data_drift_score: string | null;
  prediction_drift_score: string | null;
  feature_drift: Record<string, number> | null;
  report_uri: string | null;
  created_at: string;
};

export type AdminStats = {
  users_count: number;
  predictions: {
    total: number;
    success: number;
    failed: number;
    average_latency_ms: number | null;
    average_rating: number | null;
    mean_absolute_error_pct: number | null;
  };
  production_model: ModelVersion | null;
  latest_monitoring_run: MonitoringRun | null;
};

export type AuditEvent = {
  id: string;
  actor_user_id: string | null;
  event_type: string;
  entity_type: string | null;
  entity_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  created_at: string;
};
