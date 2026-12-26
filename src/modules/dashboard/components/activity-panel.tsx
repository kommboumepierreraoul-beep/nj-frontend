import Link from "next/link";
import { routes } from "@/config/routes";
import { SALES_ORDER_STATUS_LABELS } from "@/modules/sales-orders/badges";
import { formatCurrency } from "@/lib/format";
import { translate } from "@/i18n/translate";
import type { DashboardCurrencySummary, DashboardSummary } from "../types";

const PANEL = "rounded-[14px] border border-border bg-surface";

/** Chiffres secondaires, réunis dans une seule carte. */
function Figures({ items }: { items: { label: string; value: React.ReactNode; hint?: string }[] }) {
  return (
    <dl className={`${PANEL} grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0`}>
      {items.map(({ label, value, hint }) => (
        <div key={label} className="px-5 py-4">
          <dt className="text-[12.5px] text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-[18px] font-bold tabular-nums text-foreground">{value}</dd>
          {hint ? <dd className="mt-0.5 text-xs text-muted-foreground">{hint}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

export function CurrencyFigures({ row }: { row: DashboardCurrencySummary }) {
  const code = row.currency.code;
  return (
    <Figures
      items={[
        { label: translate("dashboard.confirmedOrders"), value: row.orders_count },
        { label: translate("dashboard.averageOrder"), value: formatCurrency(row.average_order, code) },
        { label: translate("dashboard.commission"), value: formatCurrency(row.commission_total, code), hint: translate("dashboard.commissionHint") },
      ]}
    />
  );
}

export function TopClients({ row }: { row: DashboardCurrencySummary }) {
  if (row.top_clients.length === 0) return null;
  const best = row.top_clients[0].sales_total;

  return (
    <section className={`${PANEL} px-5 py-4`}>
      <h3 className="text-sm font-bold text-foreground">{translate("dashboard.topClients")}</h3>
      <ol className="mt-3 space-y-3.5">
        {row.top_clients.map((client) => (
          <li key={client.id}>
            <Link href={routes.clients.detail(client.id)} className="group block text-[13px]">
              <span className="flex justify-between gap-3">
                <span className="truncate font-semibold text-foreground group-hover:underline">{client.full_name}</span>
                <span className="shrink-0 font-bold tabular-nums">{formatCurrency(client.sales_total, row.currency.code)}</span>
              </span>
              <Bar share={best > 0 ? client.sales_total / best : 0} />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Bar({ share }: { share: number }) {
  return (
    <span aria-hidden className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-background">
      <span className="block h-full rounded-full bg-accent" style={{ width: `${share * 100}%` }} />
    </span>
  );
}

export function ActivityPanel({ activity }: { activity: DashboardSummary["activity"] }) {
  const { quoted_orders: quoted, confirmed_quotes: confirmed, new_clients: newClients, orders_by_status: statuses } = activity;
  const most = Math.max(1, ...statuses.map((row) => row.count));

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-bold text-foreground">{translate("dashboard.activity")}</h2>
      <Figures
        items={[
          { label: translate("dashboard.quoted"), value: quoted },
          {
            label: translate("dashboard.confirmRate"),
            value: quoted > 0 ? `${Math.round((confirmed / quoted) * 100)} %` : "—",
            hint: translate("dashboard.confirmHint", { count: confirmed, total: quoted }),
          },
          { label: translate("dashboard.newClients"), value: newClients },
        ]}
      />
      <div className={`${PANEL} px-5 py-4`}>
        <h3 className="text-sm font-bold text-foreground">{translate("dashboard.byStatus")}</h3>
        <p className="text-xs text-muted-foreground">{translate("dashboard.unpaidHint")}</p>
        <ul className="mt-3 grid gap-x-8 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {statuses.map(({ status, count }) => (
            <li key={status}>
              <Link href={`${routes.salesOrders.list}?status=${status}`} className="group block text-[13px]">
                <span className="flex justify-between gap-3">
                  <span className="text-foreground group-hover:underline">{SALES_ORDER_STATUS_LABELS[status]}</span>
                  <span className="font-bold tabular-nums">{count}</span>
                </span>
                <Bar share={count / most} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
