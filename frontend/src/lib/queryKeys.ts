/** Clés du cache TanStack Query. */
export const keys = {
  account: ["account"],
  history: ["history"],
  options: ["catalog", "options"],
  brands: ["catalog", "brands"],
  models: (brand: string) => ["catalog", "models", brand],
  car: (brand: string, model: string) => ["catalog", "car", brand, model],
};
