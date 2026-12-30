import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteUser,
  getAuditEvents,
  getModelVersions,
  getMonitoring,
  getStats,
  getUsers,
  runMonitoring,
  setModelStatus,
  syncModel,
  updateUser,
  verifyUser,
} from "@/lib/api";
import { keys } from "@/lib/queryKeys";

const USERS_PAGE = 20;

export const useStats = () => useQuery({ queryKey: keys.stats, queryFn: getStats });
export const useModelVersions = () => useQuery({ queryKey: keys.versions, queryFn: getModelVersions });
export const useMonitoring = () => useQuery({ queryKey: keys.monitoring, queryFn: getMonitoring });
export const useAuditEvents = (limit: number) =>
  useQuery({ queryKey: keys.audit(limit), queryFn: () => getAuditEvents(limit), placeholderData: (previous) => previous });

export const useUsers = (search: string) =>
  useInfiniteQuery({
    queryKey: keys.users(search),
    // Une ligne de plus que la page : elle indique s'il en reste.
    queryFn: ({ pageParam }) => getUsers(USERS_PAGE + 1, pageParam, search),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.length > USERS_PAGE ? pages.length * USERS_PAGE : undefined),
    placeholderData: (previous) => previous,
    select: ({ pages }) => {
      const users = pages.flatMap((page) => page.slice(0, USERS_PAGE));
      return [...new Map(users.map((user) => [user.id, user])).values()];
    },
  });

/** Adresses des comptes par identifiant, pour rendre le journal lisible. */
export const useUserEmails = () =>
  useQuery({
    queryKey: keys.names,
    queryFn: () => getUsers(200, 0),
    select: (users) => new Map(users.map((user) => [user.id, user.email])),
  });

/** Une action d'administration peut changer les listes, les chiffres et le journal : tout est relu. */
function useAdminAction<Input, Output>(action: (input: Input) => Promise<Output>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: () => client.invalidateQueries({ queryKey: keys.admin }),
  });
}

export const useUpdateUser = () => useAdminAction(updateUser);
export const useVerifyUser = () => useAdminAction(verifyUser);
export const useDeleteUser = () => useAdminAction(deleteUser);
export const useSetModelStatus = () => useAdminAction(setModelStatus);
export const useSyncModel = () => useAdminAction<void, unknown>(syncModel);
export const useRunMonitoring = () => useAdminAction<void, unknown>(runMonitoring);
