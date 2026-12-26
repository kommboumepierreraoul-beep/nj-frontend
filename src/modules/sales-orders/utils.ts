import type { SalesOrder, SalesOrderStatus } from "./types";

const NEXT_STATUSES: Record<SalesOrderStatus, SalesOrderStatus[]> = {
  BROUILLON: ["PROFORMA_ENVOYEE", "ANNULEE"],
  PROFORMA_ENVOYEE: ["CONFIRMEE", "BROUILLON", "ANNULEE"],
  CONFIRMEE: ["EXPEDIEE", "ANNULEE"],
  EXPEDIEE: ["LIVREE", "ANNULEE"],
  LIVREE: [],
  ANNULEE: [],
};

/** Même enchaînement que `SalesOrderStatus::nextStatuses()` côté backend, qui reste seul juge. */
export function nextStatuses(order: Pick<SalesOrder, "status" | "type">): SalesOrderStatus[] {
  if (order.status === "CONFIRMEE" && order.type === "PRESTATION_SERVICE") return ["LIVREE", "ANNULEE"];
  return NEXT_STATUSES[order.status];
}

/** Dès qu'un paiement est actif, l'API refuse toute modification des montants. */
export function areAmountsLocked(order: Pick<SalesOrder, "payments">): boolean {
  return (order.payments ?? []).some((payment) => !payment.is_voided);
}

interface LineAmounts {
  quantity?: number | string | null;
  unit_price?: number | string | null;
  discount_amount?: number | string | null;
  purchase_unit_price?: number | string | null;
  purchase_exchange_rate?: number | string | null;
}

/** Marge d'une ligne avant commission, dans la devise de vente. Null si le coût ou le taux manque. */
export function lineMargin(line: LineAmounts, sameCurrency: boolean): number | null {
  const isEmpty = (value: unknown) => value === undefined || value === null || value === "";
  if (isEmpty(line.purchase_unit_price)) return null;
  const rate = sameCurrency ? 1 : Number(line.purchase_exchange_rate || 0);
  if (rate <= 0) return null;
  const quantity = Number(line.quantity || 0);
  const margin = quantity * Number(line.unit_price || 0) - Number(line.discount_amount || 0) - quantity * Number(line.purchase_unit_price) * rate;
  return Number.isFinite(margin) ? Math.round(margin * 100) / 100 : null;
}

interface RatedCurrency {
  code: string;
  latest_rate_to_xaf?: string | null;
}

/** Taux proposé à partir des derniers relevés vers le XAF ; null si l'un des deux manque. */
export function suggestedRate(from?: RatedCurrency, to?: RatedCurrency): number | null {
  const toXaf = (currency?: RatedCurrency) => (currency?.code === "XAF" ? 1 : Number(currency?.latest_rate_to_xaf || 0));
  const [source, target] = [toXaf(from), toXaf(to)];
  return source > 0 && target > 0 ? Number((source / target).toFixed(6)) : null;
}
