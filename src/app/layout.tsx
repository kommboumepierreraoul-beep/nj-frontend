import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AppProviders } from "@/providers/app-providers";
import { PwaRegistration } from "@/components/pwa-registration";
import "./globals.css";

const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
});

// Lettres étendues (ş, ğ, ł…) des noms de clients et fournisseurs : chargées seulement si la page en contient.
const interExt = localFont({
  src: "../fonts/inter-latin-ext.woff2",
  weight: "100 900",
  variable: "--font-inter-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-0130, U+0132-0151, U+0154-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

export const metadata: Metadata = {
  title: "NJ Global Trade",
  description: "Back-office NJ Global Trade — gestion commerciale, achats et facturation.",
  applicationName: "NJ Global Trade",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = { themeColor: "#111111" };

// Script anti-flash : applique la classe `dark` avant le premier rendu, à partir
// du choix explicite persisté (`localStorage["nj.theme"]`, écrit par
// src/stores/ui.store.ts). Pas de suivi automatique de `prefers-color-scheme` —
// le thème reste une bascule manuelle (design system § 2.4), défaut clair.
const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem('nj.theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // La classe du thème est posée avant React : son écart avec le serveur est voulu.
    <html lang="fr" className={`${inter.variable} ${interExt.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <PwaRegistration />
        {/* Icônes : lucide-react (composants React, aucune police externe à charger — voir src/config/nav-icons.tsx). */}
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
