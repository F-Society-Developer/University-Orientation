import Image from "next/image";
import AccountForm from "@/components/account/AccountForm";
import { SITE_NAME } from "@/lib/site";
import type { AccountMode } from "@/types/components";

export default function AccountPage({ mode }: { mode: AccountMode }) {
  return (
    <main className="band grid min-h-svh items-center gap-x-14 bg-white py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <AccountForm mode={mode} />
      <div aria-hidden className="hidden overflow-hidden rounded-[120px_48px_48px_48px] bg-asphalt px-8 py-24 lg:block">
<<<<<<< HEAD
        <p className="text-center font-display text-[min(7.4vw,6.4rem)] leading-[0.85] font-bold text-flame uppercase">
=======
        <p className="wipe text-center font-display text-[min(7.4vw,6.4rem)] leading-[0.85] font-bold text-flame uppercase">
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
          {SITE_NAME}
        </p>
        <Image
          src="/hero.png"
          alt=""
          width={1774}
          height={887}
          sizes="600px"
          loading="eager"
<<<<<<< HEAD
          className="relative -mt-[9%] h-auto w-full"
=======
          className="park relative -mt-[9%] h-auto w-full"
>>>>>>> 875e97ada0793805873261dd7a5c79a14bb38f13
        />
      </div>
    </main>
  );
}
