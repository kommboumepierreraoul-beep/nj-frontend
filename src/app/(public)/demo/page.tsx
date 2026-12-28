import type { Metadata } from "next";
import { DemoScreen } from "@/modules/auth/components/demo-screen";

export const metadata: Metadata = { title: "Essayer la démo — NJ Global Trade", robots: { index: false, follow: false } };

export default function DemoPage() {
  return <DemoScreen />;
}
