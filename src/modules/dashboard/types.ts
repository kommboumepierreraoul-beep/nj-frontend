import type { SalesOrderClientSummary, SalesOrderPaymentStatus, SalesOrderStatus } from "@/modules/sales-orders/types";
import type { Currency } from "@/modules/reference-data/types";

export type DashboardPeriod = "day" | "week" | "month";

/** Les montants ne sont jamais additionnés entre devises. */
export interface DashboardCurrencySummary {
  currency: { id: string; code: string; symbol: string | null };
  orders_count: number;
  sales_total: number;
  received_total: number;
  /** Situation d'aujourd'hui, toutes périodes confondues. */
  unpaid_total: number;
  gross_margin: number;
  orders_without_cost: number;
  average_order: number;
  commission_total: number;
  top_clients: { id: string; full_name: string; orders_count: number; sales_total: number }[];
  /** Cumul depuis le début de la période : le dernier point égale les totaux ci-dessus. */
  series: { date: string; sales: number; received: number; margin: number }[];
}

export interface DashboardSummary {
  period: DashboardPeriod;
  range: { from: string; to: string };
  currencies: DashboardCurrencySummary[];
  activity: {
    /** Commandes dont une proforma a été émise sur la période, et celles confirmées depuis. */
    quoted_orders: number;
    confirmed_quotes: number;
    new_clients: number;
    /** Situation d'aujourd'hui, toutes périodes confondues. */
    orders_by_status: { status: SalesOrderStatus; count: number }[];
  };
  reminders: { count: number; overdue: number; due_soon: number };
}

export type AlertLevel = "DEPASSEE" | "PROCHE" | null;

/** GET /dashboard/pending-sales-orders */
export interface DashboardPendingSalesOrder {
  id: string;
  reference: string;
  client: SalesOrderClientSummary;
  total_amount: number;
  /** Null tant que le client n'a pas choisi son offre. */
  balance_due: number | null;
  currency: Currency;
  payment_status: SalesOrderPaymentStatus;
  valid_until: string | null;
  jours_restants: number | null;
  niveau_alerte: AlertLevel;
}
