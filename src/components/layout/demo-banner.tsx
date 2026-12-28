"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { demoRequestUrl } from "@/config/demo";
import { translate } from "@/i18n/translate";
import { timeLeft } from "@/lib/time-left";
import { useLogout } from "@/modules/auth/hooks/use-logout";
import { useAuthStore } from "@/stores/auth.store";

const LINK = "inline-flex min-h-9 items-center text-[12.5px] font-semibold text-foreground underline-offset-4 hover:underline disabled:opacity-60";

/** Rappel permanent d'une agence d'essai ; rien pour une vraie organisation. */
export function DemoBanner() {
  const expiresAt = useAuthStore((state) => state.user?.organization?.demo_expires_at);
  return expiresAt ? <Banner expiresAt={expiresAt} /> : null;
}

function Banner({ expiresAt }: { expiresAt: string }) {
  const logout = useLogout();
  const queryClient = useQueryClient();
  const [now, setNow] = useState(() => Date.now());
  const { hours, minutes } = timeLeft(expiresAt, now);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
      // L'API seule décide de la fin : l'horloge de l'appareil peut avancer.
      if (Date.parse(expiresAt) <= Date.now()) void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    }, 30_000);
    return () => clearInterval(timer);
  }, [expiresAt, queryClient]);

  return (
    <div role="region" aria-label={translate("demo.account")} className="flex flex-wrap items-center gap-x-4 border-b border-border bg-accent-bg px-4 md:px-6">
      <p className="mr-auto py-1.5 text-[12.5px] text-foreground">
        <strong className="font-bold">{translate("demo.account")}</strong>
        {" · "}
        {hours ? translate("demo.hoursLeft", { h: hours, m: minutes }) : minutes ? translate("demo.minutesLeft", { m: minutes }) : translate("demo.lastMinute")}
      </p>
      <a href={demoRequestUrl()} className={LINK}>
        {translate("demo.requestAccess")}
      </a>
      <button type="button" className={LINK} onClick={() => logout.mutate()} disabled={logout.isPending}>
        {translate("demo.quit")}
      </button>
    </div>
  );
}
