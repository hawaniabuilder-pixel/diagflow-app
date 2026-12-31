import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import DemoBadge from "./components/DemoBadge";
import { IMAGE_PARTAGE, SITE_URL } from "./lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Référencement : adresse du site, titre par défaut, modèle de titre et aperçu de partage (réseaux sociaux)
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Vizion Scan | Logiciel de diagnostic digital pour consultants PME",
    template: "%s | Vizion Scan",
  },
  description:
    "Vizion Scan transforme un entretien avec un dirigeant de PME en diagnostic digital chiffré : points de friction, outils adaptés, plan d’action et gains en euros. Pour consultants, experts-comptables et coachs.",
  applicationName: "Vizion Scan",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Vizion Scan",
    url: SITE_URL,
    images: [IMAGE_PARTAGE],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Bandeau « MODE DÉMO » : visible dans l’espace de travail (tableau de bord, diagnostics) quand le mode démo est activé */}
        <DemoBadge />
        {children}
      </body>
    </html>
  );
}
