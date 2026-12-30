/** Clés du cache TanStack Query. */
export const keys = {
  account: ["account"],
  history: ["history"],
  summary: ["history", "summary"],
  options: ["catalog", "options"],
  brands: ["catalog", "brands"],
  models: (brand: string) => ["catalog", "models", brand],
  car: (brand: string, model: string) => ["catalog", "car", brand, model],
  admin: ["admin"],
  stats: ["admin", "stats"],
  users: (search: string) => ["admin", "users", search],
  names: ["admin", "names"],
  versions: ["admin", "models"],
  monitoring: ["admin", "monitoring"],
  audit: (limit: number) => ["admin", "audit", limit],
};
