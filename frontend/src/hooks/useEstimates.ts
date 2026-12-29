import { useInfiniteQuery, useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { createEstimate, getHistory, sendFeedback } from "@/lib/api";
import { keys } from "@/lib/queryKeys";
import type { Estimate, Feedback } from "@/types/api";

const HISTORY_PAGE = 10;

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
    mutationFn: (data: Feedback) => sendFeedback(id, data),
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
