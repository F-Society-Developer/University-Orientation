import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, Permanent_Marker } from "next/font/google";
import { SITE_NAME } from "@/lib/site";
<<<<<<< HEAD
import Providers from "./providers";
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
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
      className={`${barlow.variable} ${condensed.variable} ${marker.variable}`}
    >
<<<<<<< HEAD
      <body>
        <Providers>{children}</Providers>
      </body>
=======
      <body>{children}</body>
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
    </html>
  );
}
