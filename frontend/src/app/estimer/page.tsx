import type { Metadata } from "next";
import EstimateForm from "@/components/estimate/EstimateForm";
import Header from "@/components/landing/Header";
import SiteFooter from "@/components/layout/SiteFooter";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `Estimer ma voiture : ${SITE_NAME}`,
  description: "Décrivez votre voiture d'occasion et obtenez son prix estimé, sans créer de compte.",
};

export default function EstimatePage() {
  return (
    <>
      <Header />
      <main className="band min-h-[calc(100svh-70px)] bg-white pt-8 pb-20 md:pt-12">
        <EstimateForm />
      </main>
      <footer>
        <SiteFooter />
      </footer>
    </>
  );
}
