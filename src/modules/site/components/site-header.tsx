"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { routes } from "@/config/routes";
import { homeRoute } from "@/config/space";
import { useAuthStore } from "@/stores/auth.store";
import { useLocale, useT } from "@/i18n";
import { ThemeButton } from "./theme-button";
import { TryDemoLink } from "./try-demo-link";

const LINKS = [
  { id: "demo", label: "site.nav.demo" },
  { id: "suivi", label: "site.nav.tracking" },
  { id: "documents", label: "site.nav.documents" },
  { id: "parcours", label: "site.nav.journey" },
  { id: "paiements", label: "site.nav.payments" },
  { id: "questions", label: "site.nav.questions" },
];

/** Section du menu qui occupe l'écran, ou `null` en dehors d'elles. */
function useCurrentSection(): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const here = LINKS.filter(({ id }) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        return box && box.top < window.innerHeight * 0.4 && box.bottom > window.innerHeight * 0.2;
      });
      setCurrent(here.at(-1)?.id ?? null);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);
  return current;
}

function LanguageButton({ className }: { className: string }) {
  const { locale, setLocale } = useLocale();
  const other = locale === "fr" ? "en" : "fr";
  return (
    <button type="button" lang={other} onClick={() => setLocale(other)} className={className}>
      {other === "en" ? "English" : "Français"}
    </button>
  );
}

function AccountLink({ className }: { className: string }) {
  const t = useT();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isPlatformAdmin = useAuthStore((state) => state.user?.is_platform_admin ?? false);
  return (
    <Link href={isAuthenticated ? homeRoute(isPlatformAdmin) : routes.auth.login} className={className}>
      {t(isAuthenticated ? "site.openSpace" : "site.signIn")}
    </Link>
  );
}

/** En-tête de l'accueil : le menu suit la section affichée. */
export function HomeHeader() {
  const t = useT();
  const current = useCurrentSection();
  const closeMenu = () => document.getElementById("site-menu")?.hidePopover();
  return (
    <header className="bar">
      <div className="wrap">
        <a className="logo" href="#top">
          <BrandLogo />
        </a>
        <nav aria-label={t("site.nav.label")}>
          {LINKS.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={current === id ? "true" : undefined}>
              {t(label)}
            </a>
          ))}
        </nav>
        <div className="tools">
          <LanguageButton className="tool wide" />
          <ThemeButton className="tool icon wide" />
          <AccountLink className="tool wide" />
          <TryDemoLink className="btn yellow small">{t("site.tryDemo")}</TryDemoLink>
          <button type="button" popoverTarget="site-menu" aria-label={t("site.nav.menu")} className="tool icon burger">
            <Menu aria-hidden size={26} className="closed" />
            <X aria-hidden size={26} className="opened" />
          </button>
        </div>
      </div>
      <div id="site-menu" popover="auto">
        <div className="wrap">
          <nav aria-label={t("site.nav.label")}>
            {LINKS.map(({ id, label }) => (
              <a key={id} href={`#${id}`} onClick={closeMenu} aria-current={current === id ? "true" : undefined}>
                {t(label)}
              </a>
            ))}
          </nav>
          <div className="settings">
            <LanguageButton className="tool" />
            <ThemeButton withLabel className="tool" />
          </div>
          <a className="btn yellow" href="#fin" onClick={closeMenu}>
            {t("site.askDemo")}
          </a>
          <AccountLink className="btn line" />
        </div>
      </div>
    </header>
  );
}

/** En-tête des autres pages publiques. */
export function PageHeader() {
  const t = useT();
  return (
    <header className="bar page">
      <div className="wrap">
        <Link className="logo" href={routes.home}>
          <BrandLogo />
        </Link>
        <div className="tools">
          <Link href={routes.home} className="tool wide">
            <ArrowLeft aria-hidden size={18} />
            {t("site.back")}
          </Link>
          <LanguageButton className="tool" />
          <ThemeButton className="tool icon" />
          <AccountLink className="btn yellow small" />
        </div>
      </div>
    </header>
  );
}
