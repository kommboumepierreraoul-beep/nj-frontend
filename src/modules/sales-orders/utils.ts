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

/** Encaissements moins remboursements, mouvements annulés exclus. */
export function netCollected(payments: SalesOrder["payments"] = []): number {
  return payments.filter((payment) => !payment.is_voided).reduce((sum, payment) => sum + (payment.direction === "REMBOURSEMENT" ? -1 : 1) * Number(payment.amount), 0);
}

/** Valable jusqu'à la fin du dernier jour. `today` : jour local AAAA-MM-JJ. */
export function isPastValidity(validUntil: string | null, today: string): boolean {
  return validUntil !== null && validUntil.slice(0, 10) < today;
}

/** Comparatif sans offre retenue : les montants valent 0 en attendant le choix du client. */
export function isChoicePending(order: Pick<SalesOrder, "type" | "items" | "total_amount">): boolean {
  if (order.type !== "PRODUIT_UNIQUE_MULTI_CHOIX") return false;
  return order.items ? !order.items.some((item) => item.is_selected) : Number(order.total_amount) === 0;
}

/** Mouvement à proposer : encaisser tant qu'un montant est dû, sinon rembourser ce qui a été encaissé (règles de l'API). */
export function proposedPayment(order: Pick<SalesOrder, "status" | "payment_status" | "type" | "items" | "total_amount" | "payments">): "ENCAISSEMENT" | "REMBOURSEMENT" | null {
  if (order.status !== "ANNULEE" && order.payment_status !== "PAYEE" && !isChoicePending(order)) return "ENCAISSEMENT";
  return netCollected(order.payments) > 0 ? "REMBOURSEMENT" : null;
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
