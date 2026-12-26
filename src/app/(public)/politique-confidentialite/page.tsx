import type { Metadata } from "next";
import { PrivacyScreen } from "@/modules/site/components/privacy-screen";
import { archivo } from "@/modules/site/font";
import "@/modules/site/site.css";

export const metadata: Metadata = {
  title: "Politique de confidentialité — NJ Global Trade",
  description: "Politique de confidentialité de la plateforme NJ Global Trade.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className={`site min-h-dvh ${archivo.variable}`}>
      <PrivacyScreen />
    </div>
  );
}
