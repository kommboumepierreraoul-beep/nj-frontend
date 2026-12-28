"use client";

import { Suspense, ViewTransition } from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { AuthBackdrop } from "./auth-backdrop";
import { LoginForm } from "./login-form";
import { LoginBrandPanel } from "./login-brand-panel";
import { BrandLogoLink } from "@/components/brand-logo";
import { routes } from "@/config/routes";
import { usePlatformHost } from "@/config/space";
import { useUiStore } from "@/stores/ui.store";
import { useLocale, useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { archivo } from "@/modules/site/font";

/**
 * Colonne droite de la page de connexion, rendue côté client pour que le
 * sélecteur de langue soit fonctionnel (bascule FR/EN + rechargement, même
 * mécanisme que l'en-tête applicatif). Le panneau de marque (colonne gauche)
 * garde le texte de la maquette, hors périmètre de traduction.
 */
export function LoginScreen() {
  const t = useT();
  const { locale, setLocale } = useLocale();
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const onPlatform = usePlatformHost();

  return (
    <ViewTransition enter="auto" exit="auto" default="none">
    <div className={cn(archivo.className, "nj-auth nj-motion relative isolate grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]")}>
      <AuthBackdrop />
      <LoginBrandPanel />

      <section className="watermark relative isolate flex flex-col px-6 pb-14 pt-7 sm:px-16">
        <div className="flex flex-none items-center justify-end gap-1">
          <div className="mr-auto lg:hidden">
            <BrandLogoLink className="h-11" />
          </div>
          <button
            type="button"
            onClick={() => setLocale(locale === "fr" ? "en" : "fr")}
            lang={locale === "fr" ? "en" : "fr"}
            className="h-11 cursor-pointer rounded-full px-3.5 text-[13px] font-medium text-muted-foreground transition-colors duration-300 ease-out hover:bg-foreground/[0.06] hover:text-foreground"
          >
            {locale === "fr" ? "English" : "Français"}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            title={t("header.theme")}
            aria-label={t("header.theme")}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-300 ease-out hover:bg-foreground/[0.06] hover:text-foreground"
          >
            <Moon className="h-[18px] w-[18px] dark:hidden" />
            <Sun className="hidden h-[18px] w-[18px] dark:block" />
          </button>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col items-start justify-center gap-[30px] py-8">
          <div className="flex flex-col gap-2.5" style={{ animation: "njRise 700ms cubic-bezier(.2,.7,.2,1) 120ms both" }}>
            <div className="text-[12px] font-semibold tracking-[0.18em] text-link">{t(onPlatform ? "platform.space" : "login.eyebrow")}</div>
            <h2 className="m-0 text-[26px] font-medium leading-[1.1] tracking-[-0.04em] text-foreground sm:text-[32px]">
              {t("login.heading")}
            </h2>
            <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground text-pretty">
              {t(onPlatform ? "platform.loginLead" : "login.lead")}
            </p>
          </div>

          <div className="w-full" style={{ animation: "njRise 700ms cubic-bezier(.2,.7,.2,1) 220ms both" }}>
            <Suspense fallback={<p className="text-sm text-muted-foreground">{t("login.loading")}</p>}>
              <LoginForm withGoogle={!onPlatform} />
            </Suspense>
          </div>

          {onPlatform ? null : (
            <p className="text-[12.5px] text-text-tertiary">
              {t("login.noAccount")}{" "}
              <Link href={routes.home} className="inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline">
                {t("login.discover")}
              </Link>
            </p>
          )}
        </div>

        <div className="flex flex-none flex-wrap items-center justify-between gap-4 text-[12px] font-semibold tracking-[0.12em] text-text-quaternary">
          <div>© {new Date().getFullYear()} NJ GLOBAL TRADE CO. LTD</div>
          <div className="flex gap-5">
            <Link href={routes.privacy} className="inline-flex min-h-11 items-center hover:text-foreground">{t("login.footerPrivacy")}</Link>
          </div>
        </div>
      </section>
    </div>
    </ViewTransition>
  );
}
