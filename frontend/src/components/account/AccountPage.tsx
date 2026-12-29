import Image from "next/image";
import AccountForm from "@/components/account/AccountForm";
import Header from "@/components/landing/Header";
import { SITE_NAME } from "@/lib/site";

export default function AccountPage({ mode }: { mode: "login" | "register" }) {
  return (
    <>
      <Header />
      <main className="band grid items-center gap-x-14 bg-white pt-6 pb-16 lg:min-h-[calc(100svh-70px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <AccountForm mode={mode} />
        <div aria-hidden className="hidden overflow-hidden rounded-[120px_48px_48px_48px] bg-asphalt px-8 py-24 lg:block">
          <p className="text-center font-display text-[min(7.4vw,6.4rem)] leading-[0.85] font-bold text-flame uppercase">
            {SITE_NAME}
          </p>
          <Image
            src="/hero.png"
            alt=""
            width={1774}
            height={887}
            sizes="600px"
            loading="eager"
            className="relative -mt-[9%] h-auto w-full"
          />
        </div>
      </main>
    </>
  );
}
