"use client";

import Link from "next/link";
import { ArrowRight, Building2, CircleAlert, CircleCheck, ShoppingCart, Users } from "lucide-react";
import { PageHeader } from "@/components/data-display/page-header";
import { ErrorState } from "@/components/data-display/error-state";
import { KpiCard } from "@/components/data-display/kpi-card";
import { TrendChart } from "@/components/data-display/trend-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/stores/auth.store";
import { useOrganizations } from "@/modules/platform/hooks/use-organizations";
import { usePlatformLogs, usePlatformOverview } from "@/modules/platform/hooks/use-platform";
import { eventLabel, logTarget } from "@/modules/platform/log-summary";
import type { Organization } from "@/modules/platform/types";
import { formatNumber, formatRelativeTime } from "@/lib/format";
import { routes } from "@/config/routes";
import { translate } from "@/i18n/translate";

function concern(organization: Organization): string | null {
  if (organization.status !== "ACTIVE") return null;
  if (organization.owners_count === 0) return "platform.noOwner";
  if (organization.recent_orders_count === 0) return "platform.noActivity";
  return null;
}

export default function PlatformOverviewPage() {
  const name = useAuthStore((state) => state.user?.full_name || state.user?.name || "");
  const overview = usePlatformOverview();
  const organizations = useOrganizations();
  const logs = usePlatformLogs({ page: 1, per_page: 6 });
  const failed = [overview, organizations].find((query) => query.isError);

  if (failed) return <ErrorState error={failed.error} onRetry={() => failed.refetch()} />;

  const list = organizations.data ?? [];
  const suspended = list.filter((item) => item.status !== "ACTIVE").length;
  const toWatch = list.flatMap((organization) => {
    const reason = concern(organization);
    return reason ? [{ organization, reason }] : [];
  });

  return (
    <div className="space-y-6">
      <PageHeader title={translate("nav.overview")} description={translate("platform.welcome", { x: name })} />

      {!overview.data || !organizations.data ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-36 w-full rounded-[14px]" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <KpiCard label={translate("platform.activeOrganizations")} icon={Building2} value={formatNumber(list.length - suspended)} subtext={translate("platform.suspendedCount", { x: suspended })} />
            <KpiCard label={translate("nav.accounts")} icon={Users} value={formatNumber(overview.data.accounts.total)} subtext={translate("platform.activeAccounts", { x: overview.data.accounts.active })} />
            <KpiCard label={translate("platform.orders30")} icon={ShoppingCart} value={formatNumber(overview.data.orders.reduce((sum, item) => sum + item.count, 0))} subtext={translate("platform.allOrganizations")} />
          </div>

          <TrendChart
            title={translate("platform.ordersChart")}
            hint={translate("platform.ordersChartHint")}
            data={overview.data.orders}
            series={[{ key: "count", label: translate("nav.salesOrders"), color: "var(--color-chart-1)" }]}
            formatValue={(value) => formatNumber(value)}
          />

          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
            <Panel title={translate("platform.toWatch")} href={routes.platform.organizations}>
              {toWatch.length === 0 ? (
                <p className="flex items-center gap-2.5 px-5 py-6 text-[13px] text-muted-foreground">
                  <CircleCheck className="h-[18px] w-[18px] text-success" />
                  {translate("platform.nothingToWatch")}
                </p>
              ) : (
                toWatch.map(({ organization, reason }) => (
                  <Link key={organization.id} href={routes.platform.organizationDetail(organization.id)} className="flex items-center gap-3 px-5 py-3.5 hover:bg-surface-subtle">
                    <CircleAlert className="h-[18px] w-[18px] shrink-0 text-warning" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-foreground">{organization.name}</span>
                      <span className="block text-xs text-muted-foreground">{translate(reason)}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-text-quaternary" />
                  </Link>
                ))
              )}
            </Panel>

            <Panel title={translate("platform.latestActions")} href={routes.platform.log}>
              {logs.data?.data.length ? (
                logs.data.data.map((log) => (
                  <div key={log.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold text-foreground">{eventLabel(log.action)}</span>
                      <span className="block truncate text-xs text-muted-foreground">{logTarget(log)}</span>
                    </span>
                    <span className="shrink-0 text-xs text-text-tertiary">{formatRelativeTime(log.created_at)}</span>
                  </div>
                ))
              ) : (
                <p className="px-5 py-6 text-[13px] text-muted-foreground">{translate(logs.isError ? "platform.logUnavailable" : logs.isLoading ? "state.loading" : "platform.logEmpty")}</p>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-[14px] border border-border bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 className="text-[14px] font-bold text-foreground">{title}</h2>
        <Link href={href} className="text-xs font-semibold text-link hover:underline">
          {translate("dashboard.feed.viewAll")}
        </Link>
      </div>
      <div className="divide-y divide-border">{children}</div>
    </section>
  );
}
