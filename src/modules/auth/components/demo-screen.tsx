"use client";

import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { AuthPage } from "./auth-page";
import { useStartDemo } from "../hooks/use-start-demo";
import { Button } from "@/components/ui/button";
import { demoRequestUrl } from "@/config/demo";
import { routes } from "@/config/routes";
import { homeRoute } from "@/config/space";
import { translate } from "@/i18n/translate";
import { ApiError } from "@/lib/http/api-error";
import { useAuthStore } from "@/stores/auth.store";

const BACK = { href: routes.home, label: "demo.backHome" };

function errorText(error: unknown): string {
  if (!(error instanceof ApiError)) return translate("demo.failed");
  if (error.kind === "not_found") return translate("demo.closed");
  if (error.kind === "rate_limited") return error.retryAfterSeconds ? translate("demo.tooManyWait", { m: Math.ceil(error.retryAfterSeconds / 60) }) : translate("demo.tooMany");
  if (error.code === "demo_full") return translate("demo.full");
  return error.message;
}

/** `/demo` : l'essai ne s'ouvre qu'au clic, jamais à l'affichage (robots, préchargement). */
export function DemoScreen() {
  const demo = useStartDemo();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const inDemo = Boolean(user?.organization?.demo_expires_at);
  // L'essai vient de s'ouvrir : l'écran d'attente reste jusqu'au tableau de bord.
  const isOpening = demo.isPending || Boolean(demo.data);

  return (
    <AuthPage eyebrow="demo.eyebrow" title="demo.title" intro="demo.intro" back={BACK}>
      <div className="flex flex-col gap-4">
        {isOpening ? (
          <p role="status" className="flex items-center gap-3 text-[14px] leading-[1.5] text-muted-foreground">
            <Loader2 aria-hidden className="h-6 w-6 shrink-0 animate-spin text-link" />
            {translate("demo.opening")}
          </p>
        ) : inDemo ? (
          <>
            <p className="text-[14px] leading-[1.5] text-muted-foreground">{translate("demo.alreadyOpen")}</p>
            <Button asChild className="h-12">
              <Link href={routes.dashboard.home}>{translate("demo.resume")}</Link>
            </Button>
          </>
        ) : user ? (
          <>
            <p role="status" className="text-[14px] leading-[1.5] text-muted-foreground text-pretty">
              {translate("demo.realSession", { x: user.email })}
            </p>
            <Button asChild className="h-12">
              <Link href={homeRoute(user.is_platform_admin)}>{translate("demo.keepSession")}</Link>
            </Button>
            <Button type="button" variant="outline" className="h-12" onClick={() => demo.start(true)}>
              {translate("demo.replaceSession")}
            </Button>
          </>
        ) : (
          <Button type="button" className="h-12" disabled={!hasHydrated} onClick={() => demo.start(false)}>
            {translate("demo.start")}
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Button>
        )}

        {demo.isError ? (
          <div role="alert" className="text-[13.5px] leading-[1.5] text-destructive text-pretty">
            {errorText(demo.error)}
          </div>
        ) : null}
        <a href={demoRequestUrl()} className="inline-flex min-h-11 items-center self-start text-[13.5px] font-semibold text-link underline-offset-4 hover:underline">
          {translate("site.askDemo")}
        </a>
      </div>
    </AuthPage>
  );
}

/** Fin d'un essai : ses données sont effacées, la page de connexion n'aurait pas de sens. */
export function DemoEndedScreen() {
  return (
    <AuthPage eyebrow="demo.eyebrow" title="demo.endedTitle" intro="demo.endedText" back={BACK}>
      <div className="flex flex-col gap-3">
        <Button asChild className="h-12">
          <a href={demoRequestUrl()}>{translate("demo.requestAccess")}</a>
        </Button>
        <Button asChild variant="outline" className="h-12">
          <Link href={routes.demo.start}>{translate("demo.restart")}</Link>
        </Button>
      </div>
    </AuthPage>
  );
}
