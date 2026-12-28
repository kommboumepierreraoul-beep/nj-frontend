import type { Metadata } from "next";
import { DemoEndedScreen } from "@/modules/auth/components/demo-screen";

export const metadata: Metadata = { title: "Démo terminée — NJ Global Trade", robots: { index: false, follow: false } };

export default function DemoEndedPage() {
  return <DemoEndedScreen />;
}
