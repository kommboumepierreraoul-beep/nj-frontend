import type { Metadata } from "next";
import { SiteScreen } from "@/modules/site/components/site-screen";
import { archivo } from "@/modules/site/font";
import "@/modules/site/site.css";

const title = "NJ Global Trade : le système de gestion des agences de sourcing";
const description = "Centralisez la gestion de votre agence de sourcing et générez vos proformas depuis un seul système en ligne.";

export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website", locale: "fr_FR" } };

/** Site public de présentation. L'application commence à `/login`. */
export default function Home() {
  return (
    <div className={`site ${archivo.variable}`}>
      <SiteScreen />
    </div>
  );
}
