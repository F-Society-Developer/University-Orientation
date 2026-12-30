import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, Permanent_Marker } from "next/font/google";
import { SITE_NAME } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/theme";
import Providers from "./providers";
import "./globals.css";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-barlow",
});
const condensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow-condensed",
});
const marker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-permanent-marker",
});

export const metadata: Metadata = {
  title: `${SITE_NAME} : estimer une voiture d'occasion`,
  description:
    "Estimez le prix d'une voiture d'occasion à partir de son modèle, de son année et de son kilométrage.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning // data-theme est posé par le script, avant React
      className={`${barlow.variable} ${condensed.variable} ${marker.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
