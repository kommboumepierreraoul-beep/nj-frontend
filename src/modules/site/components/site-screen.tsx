"use client";

import { useEffect, ViewTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Banknote, FileText, Landmark, LayoutGrid, Menu, Plus, Route, Smartphone, type LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { CONTACT, demoRequestUrl } from "@/config/demo";
import { env } from "@/config/env";
import { routes } from "@/config/routes";
import { homeRoute, usePlatformHost } from "@/config/space";
import { useAuthStore } from "@/stores/auth.store";
import { useLocale, useT } from "@/i18n";
import { GlassPanels } from "./glass-panels";
import { OfferDemo } from "./offer-demo";
import { OrderJourney } from "./order-journey";
import { PocketSection } from "./pocket-section";
import { SystemTour } from "./system-tour";
import { ThemeButton } from "./theme-button";

const LINKS = [
  { href: "#systeme", label: "site.nav.system" },
  { href: "#proforma", label: "site.nav.proforma" },
  { href: "#parcours", label: "site.nav.journey" },
  { href: "#questions", label: "site.nav.questions" },
];
const FEATURES: { key: string; icon: LucideIcon; href: string }[] = [
  { key: "manage", icon: LayoutGrid, href: "#systeme" },
  { key: "proforma", icon: FileText, href: "#proforma" },
  { key: "follow", icon: Route, href: "#parcours" },
];
/** Moyens de paiement que l'application sait enregistrer. */
const PAYMENTS: { key: string; icon: LucideIcon }[] = [
  { key: "Orange Money", icon: Smartphone },
  { key: "MTN MoMo", icon: Smartphone },
  { key: "Wave", icon: Smartphone },
  { key: "site.pay.transfer", icon: Landmark },
  { key: "site.pay.cash", icon: Banknote },
];
/** Chiffres du logiciel lui-même, pas de sa clientèle. */
const FACTS = [
  { value: 5, key: "steps" },
  { value: 4, key: "documents" },
  { value: 3, key: "offers" },
  { value: 2, key: "languages" },
];
const QUESTIONS = ["access", "privacy", "separate", "device", "language"];
const BUTTON = "inline-flex min-h-13 items-center justify-center gap-2.5 rounded-xl px-6 text-[16px] font-semibold transition-[transform,background-color,color] duration-500 ease-[var(--ease)] hover:-translate-y-0.5 active:translate-y-0";

export function SiteScreen() {
  const t = useT();
  const router = useRouter();
  const { locale, setLocale } = useLocale();
  const onPlatform = usePlatformHost();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isPlatformAdmin = useAuthStore((state) => state.user?.is_platform_admin ?? false);
  const demoLink = demoRequestUrl();

  const otherLanguage = locale === "fr" ? "English" : "Français";
  const switchLocale = () => setLocale(locale === "fr" ? "en" : "fr");

  // Le domaine d'administration n'a pas de site public.
  useEffect(() => {
    if (onPlatform) router.replace(routes.auth.login);
  }, [onPlatform, router]);
  if (onPlatform) return null;

  return (
    <ViewTransition enter="auto" exit="auto" default="none">
      <div>
        <div aria-hidden className="site-grid" />
        <a href="#systeme" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">
          {t("site.skip")}
        </a>
        <header className="site-bar fixed inset-x-0 top-0 z-40 px-5 sm:px-10 lg:px-16">
          <div className="mx-auto flex max-w-[1240px] items-center gap-1 py-2.5 sm:gap-3">
            <a href="#top" className="shrink-0">
              <BrandLogo className="h-9 sm:h-10" />
            </a>
            <nav aria-label={t("site.nav.label")} className="mx-auto hidden gap-1 lg:flex">
              {LINKS.map((link) => (
                <a key={link.href} href={link.href} className="rounded-lg px-4 py-2.5 text-[15px] font-medium transition-colors duration-300 hover:bg-[var(--pale)]">
                  {t(link.label)}
                </a>
              ))}
            </nav>
            <button type="button" onClick={switchLocale} className="hidden min-h-11 cursor-pointer rounded-lg px-3 text-[15px] font-medium transition-colors duration-300 hover:bg-[var(--pale)] lg:block">
              {otherLanguage}
            </button>
            <ThemeButton className="hidden h-11 w-11 justify-center lg:inline-flex" />
            <Link href={isAuthenticated ? homeRoute(isPlatformAdmin) : routes.auth.login} className="ml-auto inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-5 text-[15px] font-semibold site-primary lg:ml-0">
              {t(isAuthenticated ? "site.openSpace" : "site.signIn")}
            </Link>
            <button type="button" popoverTarget="site-menu" aria-label={t("site.nav.menu")} className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg transition-colors duration-300 hover:bg-[var(--pale)] lg:hidden">
              <Menu aria-hidden className="h-6 w-6" />
            </button>
          </div>
          <div id="site-menu" popover="auto" className="site-menu p-3">
            <nav aria-label={t("site.nav.label")}>
              {LINKS.map((link) => (
                <a key={link.href} href={link.href} onClick={() => document.getElementById("site-menu")?.hidePopover()} className="flex min-h-14 items-center rounded-xl px-5 text-[19px] font-bold transition-colors duration-300 hover:bg-[var(--pale)]">
                  {t(link.label)}
                </a>
              ))}
            </nav>
            <button type="button" onClick={switchLocale} className="flex min-h-14 w-full cursor-pointer items-center rounded-xl px-5 text-[17px] font-medium transition-colors duration-300 hover:bg-[var(--pale)]">
              {otherLanguage}
            </button>
            <ThemeButton withLabel className="min-h-14 w-full px-5 text-[17px] font-medium" />
          </div>
        </header>

        <main>
          <section id="top" className="site-lit relative overflow-hidden px-5 pt-[68px] sm:px-10 lg:px-16">
            <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center lg:min-h-[min(calc(100svh-150px),760px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
              <div className="relative z-10 pt-14 lg:py-16">
                <h1 className="site-wide text-[clamp(2.7rem,12.4vw,4.6rem)] leading-[1] lg:text-[clamp(3.8rem,5.9vw,5.5rem)]">
                  {["site.hero.one", "site.hero.two", "site.hero.three"].map((line, index) => (
                    <span key={line} className="site-hero-line" style={{ animationDelay: `${index * 130}ms` }}>
                      <span className={index === 2 ? "site-fade" : undefined}>{t(line)}</span>{" "}
                    </span>
                  ))}
                </h1>
                <div className="site-hero-rest">
                  <p className="mt-5 max-w-[42ch] text-[17px] leading-relaxed text-[var(--soft)] sm:text-[19px]">{t("site.hero.lead")}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a href={demoLink} className={`${BUTTON} site-primary`}>
                      {t("site.askDemo")}
                      <ArrowRight aria-hidden className="h-4.5 w-4.5" />
                    </a>
                    {env.NEXT_PUBLIC_DEMO_ENABLED ? (
                      <Link href={routes.demo.start} className={`${BUTTON} site-card !rounded-xl hover:bg-[var(--pale)]`}>
                        {t("demo.start")}
                      </Link>
                    ) : null}
                    <a href="#systeme" className={`${BUTTON} site-card !rounded-xl hover:bg-[var(--pale)]`}>
                      {t("site.seeSystem")}
                    </a>
                  </div>
                </div>
              </div>
              <div className="relative flex justify-center lg:justify-start">
                <span aria-hidden className="site-beam" />
                <GlassPanels className="shrink-0 text-[clamp(11px,3.4vw,14px)] sm:text-[clamp(7.2px,2.15vw,14px)] lg:text-[clamp(11.5px,1.03vw,15px)]" />
              </div>
            </div>
          </section>

          <section className="site-section px-5 py-7 sm:px-10 lg:px-16">
            <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <h2 className="w-full text-[15px] text-[var(--soft)] xl:w-auto">{t("site.pay.title")}</h2>
              <ul className="contents">
                {PAYMENTS.map(({ key, icon: Icon }) => (
                  <li key={key} className="flex items-center gap-2.5 text-[16px] font-semibold tracking-tight max-sm:w-[calc(50%-0.75rem)] lg:text-[18px]">
                    <Icon aria-hidden className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                    {key.startsWith("site.") ? t(key) : key}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="site-section px-5 py-14 sm:px-10 lg:px-16 lg:py-20">
            <div className="mx-auto grid max-w-[1240px] gap-4 md:grid-cols-3 lg:grid-cols-4">
              <div className="mb-4 md:col-span-3 lg:col-span-1 lg:mb-0 lg:pr-6">
                <h2 className="site-wide text-[clamp(1.9rem,2.6vw,2.3rem)]">{t("site.why.title")}</h2>
                <p className="mt-4 text-[16px] leading-relaxed text-[var(--soft)]">{t("site.why.text")}</p>
              </div>
              {FEATURES.map(({ key, icon: Icon, href }) => (
                <div key={key} className="site-card flex flex-col p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--pale)] text-[var(--gold)]">
                    <Icon aria-hidden className="h-6 w-6" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-6 text-[20px] font-semibold tracking-tight">{t(`site.why.${key}`)}</h3>
                  <p className="mb-5 mt-2 text-[15px] leading-relaxed text-[var(--soft)]">{t(`site.why.${key}Text`)}</p>
                  <a href={href} className="group mt-auto inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-semibold underline-offset-4 hover:underline">
                    {t(`site.why.${key}Link`)}
                    <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-500 ease-[var(--ease)] group-hover:translate-x-1" />
                  </a>
                </div>
              ))}
            </div>
          </section>

          <SystemTour />
          <section className="site-section px-5 py-10 sm:px-10 lg:px-16 lg:py-12">
            <dl className="mx-auto grid max-w-[1240px] grid-cols-2 gap-y-8 lg:grid-cols-4">
              {FACTS.map(({ value, key }) => (
                <div key={key} className="flex flex-col-reverse justify-end pr-5 lg:pl-6 lg:first:pl-0">
                  <dt className="mt-1 text-[15px] leading-snug text-[var(--soft)]">{t(`site.facts.${key}`)}</dt>
                  <dd className="site-wide text-[clamp(2.4rem,4vw,3.2rem)]">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <OfferDemo />
          <section className="site-section px-5 py-10 sm:px-10 lg:px-16">
            <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-10 gap-y-5">
              <h2 className="text-[21px] font-semibold tracking-tight">{t("site.demo.next")}</h2>
              <a href={demoLink} className={`${BUTTON} site-primary`}>
                {t("site.askDemo")}
                <ArrowRight aria-hidden className="h-4.5 w-4.5" />
              </a>
            </div>
          </section>
          <PocketSection />
          <OrderJourney />

          <section id="questions" className="site-section px-5 pb-20 pt-24 sm:px-10 lg:px-16 lg:pb-28 lg:pt-24">
            <div className="mx-auto grid max-w-[1240px] gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.5fr]">
              <h2 className="site-wide text-[clamp(1.9rem,3.6vw,2.8rem)]">{t("site.questions.title")}</h2>
              <div>
                {QUESTIONS.map((item) => (
                  <details key={item} name="questions" className="group border-b border-[var(--line)]">
                    <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[18px] font-semibold">
                      {t(`site.questions.${item}.q`)}
                      <Plus aria-hidden className="h-6 w-6 shrink-0 transition-transform duration-500 ease-[var(--ease)] group-open:rotate-[135deg]" />
                    </summary>
                    <p className="max-w-[62ch] pb-6 text-[17px] leading-relaxed text-[var(--soft)]">{t(`site.questions.${item}.a`)}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className="site-section site-lit overflow-hidden px-5 sm:px-10 lg:px-16">
            <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-x-10 lg:grid-cols-[1.35fr_1fr]">
              <div className="pt-20 lg:py-28">
                <h2 className="site-wide max-w-[15ch] text-[clamp(2.2rem,5.2vw,4.2rem)]">{t("site.close.title")}</h2>
                <p className="mt-6 max-w-[48ch] text-[17px] leading-relaxed text-[var(--soft)]">{t("site.close.text")}</p>
                <a href={demoLink} className={`${BUTTON} site-primary mt-8`}>
                  {t("site.askDemo")}
                  <ArrowRight aria-hidden className="h-4.5 w-4.5" />
                </a>
              </div>
              <div className="-mb-16 flex justify-center">
                <GlassPanels className="shrink-0 text-[clamp(11px,3.4vw,14px)] sm:text-[clamp(7.2px,2.15vw,11px)] lg:text-[11px]" />
              </div>
            </div>
          </section>
        </main>

        <footer className="site-section px-5 pb-10 pt-6 text-[15px] sm:px-10 lg:px-16">
          <div className="mx-auto flex max-w-[1240px] flex-col gap-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} NJ Global Trade Co. Ltd</p>
            <nav aria-label={t("site.nav.footer")} className="flex flex-wrap gap-x-6">
              {LINKS.map((link) => (
                <a key={link.href} href={link.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline lg:hidden">
                  {t(link.label)}
                </a>
              ))}
              <a href={`mailto:${CONTACT}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {CONTACT}
              </a>
              <Link href={routes.privacy} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {t("site.privacy")}
              </Link>
            </nav>
          </div>
        </footer>
      </div>
    </ViewTransition>
  );
}
