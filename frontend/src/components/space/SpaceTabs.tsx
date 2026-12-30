"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount } from "@/hooks/useAccount";
import { ACCOUNT_PATH, ADMIN_LINKS, ADMIN_PATH, HISTORY_PATH } from "@/lib/site";

const CLIENT_LINKS = [
  [ACCOUNT_PATH, "Mon espace"],
  [HISTORY_PATH, "Historique"],
];

/** Onglets de l'espace ouvert. Un administrateur passe de l'un à l'autre. */
export default function SpaceTabs() {
  const path = usePathname();
  const { data: account } = useAccount();
  if (!account) return null;

  const admin = account.role === "admin";
  const inside = path.startsWith(ADMIN_PATH);
  if (inside && !admin) return null;
  const links = inside
    ? [...ADMIN_LINKS, [ACCOUNT_PATH, "Mon espace"]]
    : [...CLIENT_LINKS, ...(admin ? [[ADMIN_PATH, "Administration"]] : [])];

  return (
    <nav aria-label={inside ? "Administration" : "Mon espace"} className="mb-8 border-b-2 border-ink/20">
      <ul className="flex flex-wrap gap-x-6">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} aria-current={path === href ? "page" : undefined} className="nav-link inline-block py-2.5! font-semibold">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
