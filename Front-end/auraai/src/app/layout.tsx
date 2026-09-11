import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AuraAI — Analyse financière intelligente",
  description:
    "AuraAI automatise l'extraction de données, l'analyse des risques et la rédaction de bilans grâce à une IA sécurisée entraînée pour votre secteur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased">{children}</body>
    </html>
  );
}
