"use client";

import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { routes } from "@/config/routes";
import { homeRoute } from "@/config/space";
import { useAuthStore } from "@/stores/auth.store";
import { useLocale, useT } from "@/i18n";
import { PRIVACY, type PrivacyBlock } from "../privacy-content";
import { ThemeButton } from "./theme-button";

const CONTACT = "contact@njglobaltrade.com";

/** Rend cliquable l'adresse de contact citée dans un paragraphe. */
function Paragraph({ text }: { text: string }) {
  const [before, after] = text.split(CONTACT);
  if (after === undefined) return <p>{text}</p>;
  return (
    <p>
      {before}
      <a href={`mailto:${CONTACT}`} className="break-words font-semibold text-black underline underline-offset-4">
        {CONTACT}
      </a>
      {after}
    </p>
  );
}

/** Les couples « intitulé, détail » se lisent en deux colonnes, les listes simples en puces. */
function Block({ block }: { block: PrivacyBlock }) {
  if (typeof block === "string") return <Paragraph text={block} />;
  if (Array.isArray(block[0])) {
    return (
      <dl className="site-card divide-y divide-[var(--line)] px-5 sm:px-6">
        {(block as [string, string][]).map(([term, detail]) => (
          <div key={term} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
            <dt className="font-semibold text-black">{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-[var(--gold)]">
      {(block as string[]).map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function PrivacyScreen() {
  const t = useT();
  const { locale, setLocale } = useLocale();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isPlatformAdmin = useAuthStore((state) => state.user?.is_platform_admin ?? false);
  const { lead, updated, sections } = PRIVACY[locale];

  return (
    <>
      <div aria-hidden className="site-grid" />
      <header className="site-bar sticky top-0 z-40 px-5 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-[1240px] items-center gap-0.5 py-2.5 sm:gap-3">
          <Link href={routes.home} className="mr-auto shrink-0">
            <BrandLogo className="h-9 sm:h-10" />
          </Link>
          <button type="button" onClick={() => setLocale(locale === "fr" ? "en" : "fr")} className="min-h-11 cursor-pointer rounded-lg px-3 text-[15px] font-medium transition-colors duration-300 hover:bg-[var(--pale)]">
            {locale === "fr" ? "English" : "Français"}
          </button>
          <ThemeButton className="h-11 w-11 justify-center" />
          <Link href={isAuthenticated ? homeRoute(isPlatformAdmin) : routes.auth.login} className="site-primary inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-5 text-[15px] font-semibold">
            {t(isAuthenticated ? "site.openSpace" : "site.signIn")}
          </Link>
        </div>
      </header>

      <main>
        <div className="site-lit px-5 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-[1240px] pb-12 pt-8 sm:pb-16 sm:pt-12">
            <Link href={routes.home} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline-offset-4 hover:underline">
              <ArrowLeft aria-hidden className="h-4 w-4" />
              {t("site.back")}
            </Link>
            <h1 className="site-wide mt-4 max-w-[14ch] text-[clamp(2.4rem,7vw,4.8rem)]">
              <span className="site-fade block">{t("site.privacy")}</span>
            </h1>
            <p className="mt-5 max-w-[52ch] text-[18px] leading-relaxed text-[var(--soft)] sm:text-[20px]">{lead}</p>
            <p className="mt-3 text-[14px] text-[var(--soft)]">{updated}</p>
          </div>
        </div>

        <div className="site-section px-5 sm:px-10 lg:px-16">
          <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-x-16 pb-20 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <nav aria-label={t("site.toc")} className="pt-10 lg:sticky lg:top-[68px] lg:max-h-[calc(100dvh-68px)] lg:self-start lg:overflow-y-auto lg:pb-8">
              <h2 className="text-[17px] font-semibold">{t("site.toc")}</h2>
              <ol className="mt-3 grid sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-1">
                {sections.map(({ title }, index) => (
                  <li key={title}>
                    <a href={`#section-${index + 1}`} className="flex min-h-11 items-center rounded-lg text-[15px] leading-snug text-[var(--soft)] transition-colors duration-300 hover:text-black hover:underline hover:underline-offset-4">
                      {title}
                    </a>
                  </li>
                ))}
              </ol>
              <a href={`mailto:${CONTACT}`} className="mt-5 inline-flex min-h-11 max-w-full items-center gap-2.5 text-[15px] font-semibold underline-offset-4 hover:underline">
                <Mail aria-hidden className="h-4.5 w-4.5 shrink-0 text-[var(--gold)]" />
                <span className="break-all">{CONTACT}</span>
              </a>
            </nav>

            <div className="mt-10 border-t border-[var(--line)] lg:mt-0 lg:border-t-0">
              {sections.map(({ title, blocks }, index) => (
                <section key={title} id={`section-${index + 1}`} className="scroll-mt-[68px] border-b border-[var(--line)] py-10 last:border-b-0 sm:py-12">
                  <h2 className="site-wide text-[clamp(1.45rem,3vw,2rem)]">{title}</h2>
                  <div className="mt-5 max-w-[46rem] space-y-4 text-[16.5px] leading-relaxed text-[var(--soft)]">
                    {blocks.map((block, blockIndex) => (
                      <Block key={blockIndex} block={block} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
