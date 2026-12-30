import type { ReactNode, Ref } from "react";
import type { useEstimateForm } from "@/hooks/useEstimateForm";
import type { Account, Estimate } from "@/types/api";

// Mise en page

/** `compact` : plus petit sur téléphone, et sans le nom sur les plus étroits. */
export type LogoProps = { className?: string; compact?: boolean };

// Landing

export type GaugeProps = {
  id: string;
  label: string;
  unit: string;
  /** Graduation complète du cadran. */
  scale: { min: number; max: number; major: number; minor: number };
  /** Valeurs réellement disponibles. */
  min: number;
  max: number;
  step: number;
  /** Précision de la saisie au clavier dans le compteur (par défaut : step). */
  typedStep?: number;
  value: number;
  digits: number;
  valueText: string;
  formatTick: (value: number) => string;
  onChange: (value: number) => void;
};

/** Quatre options, une par vitesse ; `value` est l'indice de celle qui est engagée. */
export type GearShiftProps = {
  legend: string;
  name: string;
  options: readonly string[];
  value: number;
  onChange: (value: number) => void;
};

export type TopCarProps = { ref?: Ref<SVGSVGElement>; className?: string; color?: string; stripe?: string };

/** Point de la route du pied de page, avec sa direction et sa distance au départ. */
export type RoadPoint = { x: number; y: number; nx: number; ny: number; d: number };

export type Pair = [number, number];

export type SceneSize = { width: number; height: number; gap: { top: number; height: number } };

/** Animation du hero liée au défilement ; `draw` reçoit l'avancement, de 0 à 1. */
export type ScrollScene = { measure: () => void; draw: (t: number) => void };

// Formulaire d'estimation

export type ChoicesProps = {
  legend: string;
  name: string;
  values: readonly string[];
  labels?: Record<string, string>;
  value: string;
  required?: boolean;
  onChange: (value: string) => void;
};

export type ProgressProps = {
  steps: readonly string[];
  current: number;
  onSelect: (step: number) => void;
};

export type ResultProps = {
  estimate: Estimate;
  car: string;
  facts: string;
  rare: boolean;
  onEdit: () => void;
  onRestart: () => void;
};

/** Fiche technique telle que saisie : un champ vide prend la valeur habituelle. */
export type TechnicalSheet = Record<"engine" | "max_power" | "mileage" | "seats", string>;

export type EstimateValues = {
  brand: string;
  model: string;
  fuel: string;
  transmission: string;
  /** null : année habituelle du modèle. */
  year: number | null;
  km: number;
  owner: string;
  seller: string;
  sheet: TechnicalSheet;
};

export type EstimateFormState = ReturnType<typeof useEstimateForm>;

// Pages légales

export type LegalPageProps = {
  title: string;
  intro: string;
  sections: { heading: string; content: ReactNode }[];
};

// Compte

export type AccountMode = "login" | "register";

export type AccountFields = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  code: string;
};

/** Route du landing, tracée à travers les sections. */
export type RoadMap = {
  width: number;
  height: number;
  points: RoadPoint[];
  path: string;
  /** Hauteurs où la route traverse la page. */
  crossings: number[];
  /** Début et fin des virages serrés, en distance. */
  corners: Pair[];
  /** Distances des passages piétons, un par section. */
  stops: number[];
};

// Espace client et administration

export type CounterProps = { label: string; value: number; digits: number };

export type ConfirmButtonProps = {
  label: string;
  /** Ce que l'action va faire, montré avant de la lancer. */
  question: string;
  busy?: boolean;
  className?: string;
  onConfirm: () => void;
};

export type QueryStateProps = {
  query: { isLoading: boolean; isLoadingError: boolean; error: Error | null; refetch: () => unknown };
  text: string;
};

export type UserRowProps = { user: Account; self: boolean };
