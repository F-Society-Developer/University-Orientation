import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { createEstimate, getHistory, sendFeedback } from "@/lib/api";
import { keys } from "@/lib/queryKeys";
import type { Estimate, Feedback } from "@/types/api";

const HISTORY_PAGE = 10;
export const SUMMARY_LIMIT = 100; // maximum accepté par le backend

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

/** Estimations les plus récentes, pour le tableau de bord de l'espace client. */
export const useRecentEstimates = () =>
  useQuery({ queryKey: keys.summary, queryFn: () => getHistory(SUMMARY_LIMIT, 0) });

export function useSendFeedback(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Feedback) => sendFeedback(id, data),
    onSuccess: (updated) => {
      client.setQueryData<Estimate[]>(keys.summary, (items) => items?.map((item) => (item.id === id ? updated : item)));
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
