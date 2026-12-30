import type { AuditEvent, ModelStatus } from "@/types/api";

// Libellés français des valeurs du backend.
export const MODEL_STATUSES: Record<ModelStatus, string> = {
  candidate: "Candidat",
  validated: "Validé",
  production: "En production",
  rejected: "Rejeté",
  archived: "Archivé",
};

export const FEATURES: Record<string, string> = {
  year: "Année",
  km_driven: "Kilométrage",
  mileage: "Consommation",
  engine: "Cylindrée",
  max_power: "Puissance",
  seats: "Places",
  brand: "Marque",
  fuel: "Carburant",
  seller_type: "Vendeur",
  transmission: "Boîte de vitesses",
  owner: "Nombre de propriétaires",
};

/** Au-dessus de ce score, le backend considère que les données ont changé. */
export const DRIFT_LIMIT = 0.2;

export const EVENTS: Record<string, string> = {
  USER_CREATED: "Compte créé",
  USER_UPDATED: "Compte modifié",
  USER_DELETED: "Compte supprimé",
  USER_PASSWORD_RESET: "Mot de passe remplacé",
  USER_LOGIN: "Connexion",
  LOGIN_FAILED: "Connexion refusée",
  EMAIL_VERIFICATION_SENT: "Code de vérification envoyé",
  EMAIL_VERIFICATION_SEND_FAILED: "Code de vérification non envoyé",
  EMAIL_VERIFIED: "E-mail vérifié",
  EMAIL_VERIFICATION_FAILED: "Code de vérification refusé",
  MODEL_REGISTERED: "Modèle enregistré",
  MODEL_VALIDATED: "Modèle validé",
  MODEL_REJECTED: "Modèle rejeté",
  MODEL_DEPLOYED: "Modèle mis en production",
  MODEL_PROMOTED: "Modèle promu",
  MODEL_ARCHIVED: "Modèle archivé",
  PREDICTION_CREATED: "Estimation faite",
  PREDICTION_FEEDBACK_ADDED: "Avis ajouté",
  DRIFT_DETECTED: "Changement des données détecté",
  RETRAINING_STARTED: "Entraînement lancé",
  RETRAINING_COMPLETED: "Entraînement terminé",
};

const FIELDS: Record<string, string> = {
  role: "rôle",
  is_active: "actif",
  first_name: "prénom",
  last_name: "nom",
  status: "statut",
  feedback_rating: "note",
  actual_price: "prix réel",
};
const VALUES: Record<string, string> = { admin: "administrateur", user: "client", true: "oui", false: "non", success: "réussi", failed: "échoué", ...MODEL_STATUSES };
const readable = (value: unknown) => VALUES[String(value)] ?? String(value ?? "vide");

/** "rôle : client → administrateur". Seuls les champs connus sont montrés. */
export function describeChanges({ old_values: before, new_values: after }: AuditEvent) {
  return Object.entries(after ?? {})
    .filter(([field]) => field in FIELDS)
    .map(([field, value]) => {
      const old = before && field in before ? `${readable(before[field])} → ` : "";
      return `${FIELDS[field]} : ${old}${readable(value)}`;
    })
    .join(", ");
}

/** 0.9054 -> "0,91" */
export const decimal = (value: number, digits = 2) => value.toFixed(digits).replace(".", ",");
