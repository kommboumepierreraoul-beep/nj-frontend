"use client";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/data-display/page-header";
import { ErrorState } from "@/components/data-display/error-state";
import { useServiceStatus } from "@/modules/platform/hooks/use-platform";
import { translate } from "@/i18n/translate";

/** Contrôles de bon fonctionnement : rien à y activer. */
const HEALTH = new Set(["jobs", "debug"]);

export default function PlatformServicesPage() {
  const query = useServiceStatus();

  return (
    <div className="space-y-6">
      <PageHeader title={translate("nav.services")} description={translate("platform.servicesDesc")} />
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : !query.data ? (
        <Skeleton className="h-72 w-full rounded-[14px]" />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface">
          {query.data.map(({ key, ok }) => (
            <li key={key} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="text-[13.5px] font-semibold text-foreground">{translate(`badge.service.${key}`)}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{translate(`badge.service.${key}.${ok ? "ok" : "ko"}`)}</p>
              </div>
              <Badge tone={ok ? "success" : "warning"}>{translate(HEALTH.has(key) ? (ok ? "platform.healthOk" : "platform.healthKo") : ok ? "platform.serviceOk" : "platform.serviceKo")}</Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
