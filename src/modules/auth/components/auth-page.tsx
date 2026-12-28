"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogoLink } from "@/components/brand-logo";
import { routes } from "@/config/routes";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { archivo } from "@/modules/site/font";
import { AuthBackdrop } from "./auth-backdrop";

/** Écran centré du parcours « mot de passe » : même langage visuel que la connexion, rendu côté client pour suivre la langue choisie. */
export function AuthPage({
  eyebrow,
  title,
  intro,
  back = { href: routes.auth.login, label: "t.authBackToLogin" },
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className={cn(archivo.className, "nj-auth nj-motion relative isolate flex min-h-dvh flex-col items-center px-6 pb-14 pt-10")}>
      <AuthBackdrop centered />
      <BrandLogoLink className="h-12" />

      <div className="flex w-full max-w-[420px] flex-1 flex-col items-start justify-center gap-[26px] py-10">
        <div className="flex flex-col gap-2.5">
          <div className="text-[12px] font-semibold tracking-[0.18em] text-link">{t(eyebrow)}</div>
          <h1 className="m-0 text-[28px] font-medium leading-[1.1] tracking-[-0.04em] text-foreground">{t(title)}</h1>
          {intro ? <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground text-pretty">{t(intro)}</p> : null}
        </div>

        <div className="w-full">{children}</div>

        <Link href={back.href} className="flex min-h-11 items-center gap-1.5 text-[13px] font-medium text-link hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          {t(back.label)}
        </Link>
      </div>

      <div className="text-[12px] font-semibold tracking-[0.12em] text-text-quaternary">© {new Date().getFullYear()} NJ GLOBAL TRADE CO. LTD</div>
    </div>
  );
}
