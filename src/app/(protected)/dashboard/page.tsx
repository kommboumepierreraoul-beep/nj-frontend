"use client";

import Link from "next/link";
import { Banknote, CircleDollarSign, Hourglass, TrendingUp } from "lucide-react";
import { useAuthStore } from "@/stores/auth.store";
import { PageHeader } from "@/components/data-display/page-header";
import { EmptyState } from "@/components/data-display/empty-state";
import { ErrorState } from "@/components/data-display/error-state";
import { TrendChart } from "@/components/data-display/trend-chart";
import { KpiCard } from "@/components/data-display/kpi-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageSuspense } from "@/components/layout/page-suspense";
import { useQueryParams } from "@/hooks/use-query-params";
import { useDashboardSummary } from "@/modules/dashboard/hooks/use-dashboard-summary";
import { usePendingSalesOrders } from "@/modules/dashboard/hooks/use-pending-sales-orders";
import { PeriodFilter } from "@/modules/dashboard/components/period-filter";
import { ActivityPanel, CurrencyFigures, TopClients } from "@/modules/dashboard/components/activity-panel";
import { QuickStartPanel } from "@/modules/dashboard/components/quick-start-panel";
import { ReceivedInvitations } from "@/modules/auth/components/received-invitations";
import type { DashboardPeriod } from "@/modules/dashboard/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { routes } from "@/config/routes";
import { translate } from "@/i18n/translate";

function todayIso() {
  return new Date().toLocaleDateString("en-CA") // jour local, au format AAAA-MM-JJ;
}

export default function DashboardPage() {
  return (
    <PageSuspense>
      <DashboardPageContent />
    </PageSuspense>
  );
}

function DashboardPageContent() {
  const user = useAuthStore((state) => state.user);
  const [{ period, date }, setParams] = useQueryParams({ period: "month", date: todayIso() });
  const summary = useDashboardSummary(period as DashboardPeriod, date);
  const reminders = summary.data?.reminders;

  return (
    <div className="space-y-6">
      <PageHeader
        title={translate("page.dashboard.title")}
        description={translate("dashboard.welcome", { x: user?.full_name || user?.name || "" })}
        badges={reminders && reminders.overdue > 0 ? <Badge tone="destructive">{translate("dashboard.overdue", { count: reminders.overdue })}</Badge> : undefined}
        actions={
          <Button variant="outline" asChild>
            <Link href={routes.salesOrders.list}>{translate("nav.salesOrders")}</Link>
          </Button>
        }
      />

      <ReceivedInvitations />

      <QuickStartPanel />

      <PeriodFilter
        period={period as DashboardPeriod}
        date={date}
        caption={summary.data ? `${formatDate(summary.data.range.from)} – ${formatDate(summary.data.range.to)}` : undefined}
        onChange={(patch) => setParams(patch)}
      />

      {summary.isError ? (
        <ErrorState error={summary.error} onRetry={() => summary.refetch()} />
      ) : !summary.data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-36 w-full" />
          ))}
        </div>
      ) : summary.data.currencies.length === 0 ? (
        <EmptyState title={translate("dashboard.empty.title")} description={translate("dashboard.empty.desc")} />
      ) : (
        summary.data.currencies.map((row) => (
          <section key={row.currency.id} className="space-y-3">
            <h2 className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {row.currency.code}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard label={translate("dashboard.sales")} icon={TrendingUp} value={<Amount value={row.sales_total} currency={row.currency.code} />} />
              <KpiCard label={translate("dashboard.received")} icon={Banknote} tone="success" value={<Amount value={row.received_total} currency={row.currency.code} />} />
              <KpiCard
                label={translate("dashboard.unpaid")}
                icon={Hourglass}
                tone={row.unpaid_total > 0 ? "warning" : "default"}
                value={<Amount value={row.unpaid_total} currency={row.currency.code} />}
                subtext={translate("dashboard.unpaidHint")}
              />
              <KpiCard
                label={translate("dashboard.margin")}
                icon={CircleDollarSign}
                value={<Amount value={row.gross_margin} currency={row.currency.code} />}
                subtext={translate(row.orders_without_cost > 0 ? "dashboard.marginMissing" : "dashboard.marginHint", { count: row.orders_without_cost })}
              />
            </div>
            <CurrencyFigures row={row} />
            <TrendChart
              title={translate("dashboard.chartTitle")}
              hint={translate(period === "day" ? "dashboard.chartHintDay" : "dashboard.chartHint", { x: row.currency.code })}
              data={row.series}
              series={[
                { key: "sales", label: translate("dashboard.sales"), color: "var(--color-chart-1)" },
                { key: "received", label: translate("dashboard.received"), color: "var(--color-chart-2)" },
                { key: "margin", label: translate("dashboard.margin"), color: "var(--color-chart-3)" },
              ]}
              formatValue={(value) => formatCurrency(value, row.currency.code)}
            />
            <TopClients row={row} />
          </section>
        ))
      )}

      {summary.data ? <ActivityPanel activity={summary.data.activity} /> : null}

      <PendingOrders count={reminders?.count} />
    </div>
  );
}

function Amount({ value, currency }: { value: number; currency: string }) {
  return <span className="text-[22px]">{formatCurrency(value, currency)}</span>;
}

function PendingOrders({ count }: { count?: number }) {
  const query = usePendingSalesOrders(1, 5);
  const orders = query.data?.data ?? [];

  return (
    <section className="overflow-hidden rounded-[14px] border border-border bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 className="text-sm font-bold text-foreground">
          {translate("dashboard.pending")}
          {count ? ` (${count})` : ""}
        </h2>
        <Button variant="outline" size="sm" asChild>
          <Link href={routes.dashboard.pendingInvoices}>{translate("dashboard.feed.viewAll")}</Link>
        </Button>
      </div>
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.isLoading ? (
        <Skeleton className="m-5 h-24" />
      ) : orders.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground">{translate("dashboard.pendingEmpty")}</p>
      ) : (
        orders.map((order) => (
          <Link
            key={order.id}
            href={routes.salesOrders.detail(order.id)}
            className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-3.5 last:border-b-0 hover:bg-muted/50"
          >
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold text-foreground">{order.reference}</span>
              <span className="block truncate text-xs text-muted-foreground">{order.client.full_name}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-[13px] font-bold tabular-nums">{order.balance_due === null ? translate("dashboard.awaitingChoice") : formatCurrency(order.balance_due, order.currency.code)}</span>
              {order.valid_until ? (
                <Badge tone={order.niveau_alerte === "DEPASSEE" ? "destructive" : order.niveau_alerte === "PROCHE" ? "warning" : "neutral"}>{formatDate(order.valid_until)}</Badge>
              ) : null}
            </span>
          </Link>
        ))
      )}
    </section>
  );
}
