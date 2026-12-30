"use client";

import { useState } from "react";
import { LogOut, Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ErrorState } from "@/components/data-display/error-state";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { useSessions } from "../hooks/use-sessions";
import { useLogoutAllDevices, useRevokeSession } from "../hooks/use-session-mutations";
import { deviceName, isPhoneOrTablet, lastUsed, sortSessions } from "../sessions";
import { formatDate, formatDateTime, intlLocale } from "@/lib/format";
import type { SessionItem } from "../types";
import { translate } from "@/i18n/translate";

const SHORT_LIST = 5;

const displayName = (session: SessionItem) => deviceName(session) ?? translate("security.unknownDevice");

/** Doc/spec_pages_utilisateurs.md § B2 « Carte Sessions actives ». */
export function SessionsCard() {
  const query = useSessions();
  const revokeMutation = useRevokeSession();
  const logoutAllMutation = useLogoutAllDevices();
  const [toRevoke, setToRevoke] = useState<SessionItem | null>(null);
  const [confirmLogoutAll, setConfirmLogoutAll] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const sessions = sortSessions(query.data ?? []);
  const shown = showAll ? sessions : sessions.slice(0, SHORT_LIST);

  return (
    <section aria-labelledby="devices-title" className="rounded-[14px] border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0">
          <h2 id="devices-title" className="text-sm font-semibold text-foreground">
            {translate("security.devices")}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{translate("security.devicesHint")}</p>
        </div>
        {sessions.some((session) => !session.is_current) ? (
          <Button variant="outline" size="sm" onClick={() => setConfirmLogoutAll(true)}>
            <LogOut aria-hidden className="h-4 w-4" />
            {translate("security.signOutAll")}
          </Button>
        ) : null}
      </div>

      <div className="border-t border-border">
        {query.isError ? (
          <div className="p-5">
            <ErrorState error={query.error} onRetry={() => query.refetch()} />
          </div>
        ) : query.isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : (
          <TooltipProvider delayDuration={200}>
            <ul className="divide-y divide-border">
              {shown.map((session) => (
                <SessionRow key={session.id} session={session} onSignOut={() => setToRevoke(session)} />
              ))}
            </ul>
          </TooltipProvider>
        )}
        {sessions.length > SHORT_LIST ? (
          <div className="border-t border-border p-2 text-center">
            <Button variant="ghost" size="sm" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
              {showAll ? translate("security.showLess") : translate("security.showAll", { n: sessions.length })}
            </Button>
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(toRevoke)}
        onOpenChange={(open) => !open && setToRevoke(null)}
        title={translate("security.signOutTitle")}
        description={translate("security.signOutText", { a: toRevoke ? displayName(toRevoke) : "" })}
        confirmLabel={translate("t.deconnecter")}
        isPending={revokeMutation.isPending}
        onConfirm={() => {
          if (toRevoke) revokeMutation.mutate(toRevoke.id, { onSuccess: () => setToRevoke(null) });
        }}
      />
      <ConfirmDialog
        open={confirmLogoutAll}
        onOpenChange={setConfirmLogoutAll}
        title={translate("security.signOutAllTitle")}
        description={translate("security.signOutAllText")}
        confirmLabel={translate("security.signOutAll")}
        isPending={logoutAllMutation.isPending}
        onConfirm={() => logoutAllMutation.mutate()}
      />
    </section>
  );
}

function SessionRow({ session, onSignOut }: { session: SessionItem; onSignOut: () => void }) {
  const name = displayName(session);
  const used = lastUsed(session, intlLocale());
  const Icon = isPhoneOrTablet(deviceName(session)) ? Smartphone : Monitor;

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:flex-nowrap">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-muted text-muted-foreground">
        <Icon aria-hidden className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1 basis-[calc(100%-56px)] sm:basis-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-foreground">
          {name}
          {session.is_current ? <Badge tone="accent">{translate("security.thisDevice")}</Badge> : null}
        </p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          <Tooltip>
            <TooltipTrigger asChild>
              {/* Focalisable : la date exacte se lit aussi au clavier. */}
              <time tabIndex={0} dateTime={session.last_used_at ?? session.created_at} className={used ? "rounded-sm" : "rounded-sm font-medium text-success"}>
                {used ? translate("security.usedAgo", { x: used }) : translate("security.activeNow")}
              </time>
            </TooltipTrigger>
            <TooltipContent>{formatDateTime(session.last_used_at ?? session.created_at)}</TooltipContent>
          </Tooltip>
          <span aria-hidden> · </span>
          <span>{translate("security.signedInOn", { x: formatDate(session.created_at) })}</span>
        </p>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-text-tertiary">
          <span>{session.ip_address ? translate("security.ip", { x: session.ip_address }) : translate("security.ipUnknown")}</span>
          {session.expires_at ? <span>{translate("security.endsOn", { x: formatDate(session.expires_at) })}</span> : null}
        </p>
      </div>
      {session.is_current ? null : (
        <Button variant="outline" size="sm" className="ml-14 shrink-0 sm:ml-0" aria-label={translate("security.signOutDevice", { x: name })} onClick={onSignOut}>
          {translate("t.deconnecter")}
        </Button>
      )}
    </li>
  );
}
