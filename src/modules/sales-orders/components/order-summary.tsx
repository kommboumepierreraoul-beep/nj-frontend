import { InfoItem, type SummaryField } from "@/components/data-display/summary-card";
import { BILLING_MODE_LABELS } from "@/modules/clients/badges";
import { formatCurrency, formatDate, formatDateTime, formatPercent } from "@/lib/format";
import { localDate } from "@/lib/form-values";
import { remainingDue } from "@/lib/money";
import { cn } from "@/lib/utils";
import { translate } from "@/i18n/translate";
import { COMMISSION_TYPE_LABELS, TRANSPORT_MODE_LABELS } from "../badges";
import type { SalesOrder } from "../types";
import { isChoicePending, netCollected } from "../utils";

function daysUntil(date: string): number {
  return Math.round((Date.parse(date.slice(0, 10)) - Date.parse(localDate())) / 86_400_000);
}

/** Résumé de la fiche commande : les quatre montants qui comptent, puis les seuls champs remplis. */
export function OrderSummary({ order, isValidityExpired, children }: { order: SalesOrder; isValidityExpired: boolean; children?: React.ReactNode }) {
  const code = order.currency.code;
  const money = (value: number) => formatCurrency(value, code);
  const choicePending = isChoicePending(order);
  const collected = netCollected(order.payments);
  const due = order.status === "ANNULEE" || choicePending ? null : remainingDue(Number(order.total_amount), collected, Number(order.credited_amount), code);

  const commission = () => {
    if (choicePending || order.commission_amount === null) return null;
    const rate = order.commission_rate_applied === null ? "" : ` — ${order.commission_type === "POURCENTAGE" ? formatPercent(order.commission_rate_applied, 4) : money(order.commission_rate_applied)}`;
    return `${money(order.commission_amount)}${order.commission_type ? ` (${COMMISSION_TYPE_LABELS[order.commission_type]}${rate})` : ""}${order.commission_rule ? ` — ${order.commission_rule.label}` : ""}`;
  };
  const validity = () => {
    if (!order.valid_until) return null;
    const days = daysUntil(order.valid_until);
    const suffix = days >= 0 ? ` (${translate("t.xJRestants", { x: days })})` : isValidityExpired ? ` (${translate("t.expireeDepuisXJ", { x: Math.abs(days) })})` : "";
    return `${formatDate(order.valid_until)}${suffix}`;
  };
  const estimatedAndActual = (estimated: number | null, actual: number | null, unit: string) => (Number(estimated) || Number(actual) ? `${estimated ?? "—"} / ${actual ?? "—"} ${unit}` : null);
  const dateTime = (value: string | null) => value && formatDateTime(value);

  return (
    <div className="flex flex-col gap-5 rounded-[14px] border border-border bg-surface px-4 py-5 sm:px-6 sm:py-[22px]">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 sm:gap-x-[26px]">
        <KeyFigure label={translate(order.tax_rate !== null ? "t.totalTtcLabel" : "t.totalLabel")} value={choicePending ? translate("t.choixEnAttente") : money(order.total_amount)} />
        <KeyFigure label={translate("order.paid")} value={money(collected)} />
        <KeyFigure label={translate("order.due")} value={due === null ? "—" : money(due)} tone={due === 0 ? "text-success" : due ? "text-warning" : undefined} />
        {order.gross_margin === undefined ? null : (
          <KeyFigure label={translate("t.margeBruteHorsTransport")} value={order.gross_margin === null || choicePending ? "—" : money(order.gross_margin)} />
        )}
      </dl>

      {children}

      <Group
        title={translate("section.commande")}
        fields={[
          { label: translate("field.besoinDuClient"), value: order.need, className: "col-span-full" },
          { label: translate("t.sousTotalLabel"), value: choicePending ? null : money(order.subtotal_amount) },
          { label: translate("t.remiseGlobaleLabel"), value: Number(order.discount_amount) ? money(order.discount_amount) : null },
          { label: translate("t.commissionFigee"), value: commission() },
          { label: translate("guide.p.tva"), value: order.tax_rate === null || choicePending ? null : `${money(order.tax_amount)} (${formatPercent(order.tax_rate, 2)})` },
          { label: translate("field.avoirsEmis"), value: Number(order.credited_amount) ? money(order.credited_amount) : null },
          { label: translate("field.modeDeFacturation"), value: order.billing_mode && BILLING_MODE_LABELS[order.billing_mode] },
        ]}
      />
      <Group
        title={translate("t.transportLabel")}
        fields={[
          { label: translate("field.modeDeTransport"), value: order.transport_mode && TRANSPORT_MODE_LABELS[order.transport_mode] },
          { label: translate("field.transporteur"), value: order.carrier_name },
          { label: translate("t.noDeSuivi"), value: order.tracking_number },
          { label: translate("t.poidsEstReel"), value: estimatedAndActual(order.estimated_weight_kg, order.actual_weight_kg, "kg") },
          { label: translate("t.volumeEstReel"), value: estimatedAndActual(order.estimated_volume_cbm, order.actual_volume_cbm, "cbm") },
        ]}
      />
      <Group
        title={translate("section.dates")}
        fields={[
          { label: translate("field.dateDeCommande"), value: formatDate(order.order_date) },
          { label: translate("t.validite"), value: validity(), tone: isValidityExpired ? "warning" : "default" },
          { label: translate("t.confirmeeLe"), value: dateTime(order.confirmed_at) },
          { label: translate("t.expedieeLe"), value: dateTime(order.shipped_at) },
          { label: translate("t.livreeLe"), value: dateTime(order.delivered_at) },
          { label: translate("t.annuleeLe"), value: dateTime(order.cancelled_at) },
        ]}
      />
      <Group
        title={translate("section.notes")}
        fields={[
          { label: translate("t.notesProforma"), value: order.notes, className: "col-span-2" },
          { label: translate("field.notesInternes"), value: order.internal_notes, className: "col-span-2" },
        ]}
      />
    </div>
  );
}

function KeyFigure({ label, value, tone = "text-foreground" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-[12px] font-medium text-muted-foreground">{label}</dt>
      <dd className={cn("text-[17px] leading-tight font-extrabold tracking-[-0.02em] break-words tabular-nums sm:text-[22px]", tone)}>{value}</dd>
    </div>
  );
}

/** Rien à l'écran quand aucun champ n'est rempli. */
function Group({ title, fields }: { title: string; fields: (SummaryField & { tone?: "default" | "warning" })[] }) {
  const filled = fields.filter((field) => field.value);
  if (!filled.length) return null;
  return (
    <section className="grid gap-x-[26px] gap-y-3 border-t border-border pt-[18px] lg:grid-cols-[120px_1fr]">
      <h2 className="text-[13px] font-bold text-foreground">{title}</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:gap-x-[26px] md:grid-cols-4">
        {filled.map((field) => (
          <InfoItem key={field.label} {...field} />
        ))}
      </div>
    </section>
  );
}
