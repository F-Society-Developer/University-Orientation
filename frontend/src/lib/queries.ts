import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import {
  createEstimate,
  getAccount,
  getBrands,
  getCar,
  getHistory,
  getModels,
  getOptions,
  login,
  logout,
  register,
  resendCode,
  sendFeedback,
  verifyEmail,
  type Estimate,
} from "@/lib/api";

const HISTORY_PAGE = 10;

export const keys = {
  account: ["account"],
  history: ["history"],
  options: ["catalog", "options"],
  brands: ["catalog", "brands"],
  models: (brand: string) => ["catalog", "models", brand],
  car: (brand: string, model: string) => ["catalog", "car", brand, model],
};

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

// Estimations

export function useCreateEstimate() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createEstimate,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: keys.history });
    },
  });
}

export const useHistory = () =>
  useInfiniteQuery({
    queryKey: keys.history,
    // Une ligne de plus que la page : elle indique s'il en reste.
    queryFn: ({ pageParam }) => getHistory(HISTORY_PAGE + 1, pageParam),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.length > HISTORY_PAGE ? pages.length * HISTORY_PAGE : undefined),
    select: ({ pages }) => {
      // Une estimation faite entre deux pages décale la suite : la Map retire les doublons.
      const items = pages.flatMap((page) => page.slice(0, HISTORY_PAGE));
      return [...new Map(items.map((item) => [item.id, item])).values()];
    },
  });

export function useSendFeedback(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof sendFeedback>[1]) => sendFeedback(id, data),
    onSuccess: (updated) => {
      client.setQueryData<InfiniteData<Estimate[], number>>(
        keys.history,
        (history) =>
          history && {
            ...history,
            pages: history.pages.map((page) => page.map((item) => (item.id === id ? updated : item))),
          },
      );
    },
  });
}

// Compte

/** Compte connecté, ou null pour un visiteur. */
export const useAccount = () => useQuery({ queryKey: keys.account, queryFn: getAccount });

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: () => {
      client.removeQueries({ queryKey: keys.history });
      return client.invalidateQueries({ queryKey: keys.account });
    },
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      client.setQueryData(keys.account, null);
      client.removeQueries({ queryKey: keys.history });
    },
  });
}

export const useRegister = () => useMutation({ mutationFn: register });
export const useVerifyEmail = () => useMutation({ mutationFn: verifyEmail });
export const useResendCode = () => useMutation({ mutationFn: resendCode });
