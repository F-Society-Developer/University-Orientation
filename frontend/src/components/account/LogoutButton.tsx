"use client";

import { useRouter } from "next/navigation";
import { useLogout } from "@/hooks/useAccount";

/** Ferme la session et revient à l'accueil. */
export default function LogoutButton({ className }: { className: string }) {
  const router = useRouter();
  const logout = useLogout();

  return (
    <button
      type="button"
      disabled={logout.isPending}
      className={`cursor-pointer ${className}`}
      onClick={() => logout.mutate(undefined, { onSettled: (_, error) => !error && router.push("/") })}
    >
      Se déconnecter
    </button>
  );
}
