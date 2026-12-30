import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAccount, login, logout, register, resendCode, verifyEmail } from "@/lib/api";
import { keys } from "@/lib/queryKeys";

/** Compte connecté, ou null pour un visiteur. */
export const useAccount = () => useQuery({ queryKey: keys.account, queryFn: getAccount });

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: () => {
      client.removeQueries({ queryKey: keys.history });
      client.removeQueries({ queryKey: keys.admin });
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
      client.removeQueries({ queryKey: keys.admin });
    },
  });
}

export const useRegister = () => useMutation({ mutationFn: register });
export const useVerifyEmail = () => useMutation({ mutationFn: verifyEmail });
export const useResendCode = () => useMutation({ mutationFn: resendCode });
