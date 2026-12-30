"use client";

import { useEffect, useRef, ViewTransition } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Package, ShieldCheck, ShoppingCart, Truck, Users } from "lucide-react";
import { routes } from "@/config/routes";
import { usePlatformHost } from "@/config/space";
import { useT } from "@/i18n";
import { useReveal } from "../motion";
import { HeroScreen } from "./hero-screen";
import { JourneySection } from "./journey-section";
import { PaymentsSection } from "./payments-section";
import { QuestionsSection } from "./questions-section";
import { RequestSection } from "./request-section";
import { SiteFooter } from "./site-footer";
import { HomeHeader } from "./site-header";
import { TryDemoLink } from "./try-demo-link";

// Rendues par le serveur, mais leur code arrive à part : le haut de page n'attend pas les règles du compte démo.
const DemoSection = dynamic(() => import("./demo-section").then((module) => module.DemoSection));
const DocumentsSection = dynamic(() => import("./documents-section").then((module) => module.DocumentsSection));

const FACTS = ["languages", "currencies", "install"];
const MODULES = [
  { key: "clients", icon: Users },
  { key: "suppliers", icon: Truck },
  { key: "catalogue", icon: Package },
  { key: "orders", icon: ShoppingCart },
  { key: "team", icon: ShieldCheck },
];

export function SiteScreen() {
  const t = useT();
  const router = useRouter();
  const onPlatform = usePlatformHost();
  const page = useRef<HTMLDivElement>(null);
  useReveal(page);

  // Le domaine d'administration n'a pas de site public.
  useEffect(() => {
    if (onPlatform) router.replace(routes.auth.login);
  }, [onPlatform, router]);
  if (onPlatform) return null;

  return (
    <ViewTransition enter="auto" exit="auto" default="none">
      <div ref={page}>
        <a href="#systeme" className="skip">
          {t("site.skip")}
        </a>
        <HomeHeader />
        <main id="top">
          <section className="hero">
            <div className="wrap">
              <div>
                <h1>
                  {t("site.hero.title")} <mark>{t("site.hero.mark")}</mark>
                </h1>
                <p className="lead">{t("site.hero.lead")}</p>
                <div className="actions">
                  <TryDemoLink className="btn yellow">{t("site.tryDemo")}</TryDemoLink>
                  <a className="btn line" href="#fin">
                    {t("site.askDemo")}
                  </a>
                </div>
                <ul className="facts">
                  {FACTS.map((key) => (
                    <li key={key}>
                      <b>{t(`site.hero.${key}`)}</b>
                      {t(`site.hero.${key}Text`)}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="visual">
                <HeroScreen />
                <TryDemoLink className="cover" tabIndex={-1} aria-hidden />
              </div>
            </div>
          </section>

          <section className="band" id="systeme">
            <div className="wrap">
              <div className="intro center" data-reveal>
                <h2>{t("site.system.title")}</h2>
                <p className="lead">{t("site.system.lead")}</p>
              </div>
              <ul className="modules">
                {MODULES.map(({ key, icon: Icon }) => (
                  <li key={key} data-reveal>
                    <span className="round">
                      <Icon aria-hidden size={24} strokeWidth={1.5} />
                    </span>
                    <h3>{t(`site.system.${key}`)}</h3>
                    <p>{t(`site.system.${key}Text`)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <DemoSection />
          <DocumentsSection />
          <JourneySection />
          <PaymentsSection />
          <QuestionsSection />
          <RequestSection />
        </main>
        <SiteFooter home />
      </div>
    </ViewTransition>
  );
}
