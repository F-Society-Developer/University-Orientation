"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { keys } from "@/lib/queryKeys";

function createClient() {
  // Session expirée : le menu redevient celui d'un visiteur.
  const onError = (error: Error) => {
    if (error instanceof ApiError && error.status === 401) client.setQueryData(keys.account, null);
  };

  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        // Un refus (4xx) ne changera pas : seule une panne mérite un second essai.
        retry: (failures, error) => failures < 1 && !(error instanceof ApiError && error.status < 500),
        // En local, l'API répond même sans connexion internet.
        networkMode: "always",
      },
      mutations: { networkMode: "always" },
    },
  });
  return client;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(createClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
