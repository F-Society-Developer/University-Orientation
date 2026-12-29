import { useQuery } from "@tanstack/react-query";
import { getBrands, getCar, getModels, getOptions } from "@/lib/api";
import { keys } from "@/lib/queryKeys";

// Catalogue : il ne change qu'avec un nouvel entraînement du modèle.
const catalog = { staleTime: Infinity };

export const useOptions = () => useQuery({ queryKey: keys.options, queryFn: getOptions, ...catalog });

export const useBrands = () => useQuery({ queryKey: keys.brands, queryFn: getBrands, ...catalog });

export const useModels = (brand: string) =>
  useQuery({ queryKey: keys.models(brand), queryFn: () => getModels(brand), enabled: brand !== "", ...catalog });

export const useCar = (brand: string, model: string) =>
  useQuery({
    queryKey: keys.car(brand, model),
    queryFn: () => getCar(brand, model),
    enabled: brand !== "" && model !== "",
    ...catalog,
  });
