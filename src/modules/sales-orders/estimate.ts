import { roundMoney } from "@/lib/money";
import type { CommissionRule } from "@/modules/commission-rules/types";

type Amount = number | string | null | undefined;

export interface EstimateLine {
  item_type?: string;
  quantity?: Amount;
  unit_price?: Amount;
  discount_amount?: Amount;
  purchase_unit_price?: Amount;
  purchase_currency_id?: string | null;
  purchase_exchange_rate?: Amount;
}

/** Ce qu'il faut pour chiffrer une commande ; `undefined` : inconnu, les montants qui en dépendent ne s'affichent pas. */
export interface EstimateContext {
  currency: { id: string; code: string };
  /** Devise de l'agence, dans laquelle un palier sans devise s'entend. */
  base?: { id: string; code: string };
  /** Valeur d'une unité de la devise de la commande dans celle de l'agence, au taux du marché. */
  rateToBase?: number;
  client?: { has_custom_commission: boolean; custom_commission_rate: Amount };
  rules?: CommissionRule[];
  discount: Amount;
  taxRate: Amount;
  /** Montant saisi pour cette commande : remplace la règle. */
  customCommission?: Amount;
  /** Commission déjà figée sur la commande ; absente, elle se calcule. */
  commission?: Amount;
}

export interface Estimate {
  subtotal: number;
  commission: number | null;
  /** Taux appliqué ; null pour un forfait. */
  commissionRate: number | null;
  total: number | null;
  margin: number | null;
}

const number = (value: Amount) => Number(value || 0);

/** Coût d'achat d'une ligne, arrondi ; null s'il manque pour un produit. */
function lineCost(line: EstimateLine, currency: EstimateContext["currency"]): number | null {
  if (line.purchase_unit_price === undefined || line.purchase_unit_price === null || line.purchase_unit_price === "") return line.item_type === "SERVICE" ? 0 : null;
  const rate = !line.purchase_currency_id || line.purchase_currency_id === currency.id ? 1 : number(line.purchase_exchange_rate);
  return rate > 0 ? roundMoney(number(line.quantity) * number(line.purchase_unit_price) * rate, currency.code) : null;
}

/** Mêmes règles que `CommissionRule::commissionFor` : montant de la commande, client, palier de la devise, puis palier de l'agence au taux du marché. */
function commissionFor(subtotal: number, { currency, base, rateToBase, client, rules, customCommission }: EstimateContext): { amount: number; rate: number | null } | null {
  if (subtotal <= 0) return { amount: 0, rate: null };
  if (customCommission !== undefined && customCommission !== null && customCommission !== "") return { amount: roundMoney(Number(customCommission), currency.code), rate: null };
  if (!client) return null;
  if (client.has_custom_commission) {
    const rate = number(client.custom_commission_rate);
    return { amount: roundMoney((subtotal * rate) / 100, currency.code), rate };
  }
  if (!rules || !base) return null;

  const active = rules.filter((rule) => rule.is_active).sort((a, b) => a.sort_order - b.sort_order || (a.id < b.id ? -1 : 1));
  const find = (amount: number, currencyId: string) =>
    active.find(
      (rule) => (rule.currency_id ?? base.id) === currencyId && Number(rule.min_amount) <= amount && (rule.max_amount === null || Number(rule.max_amount) > amount),
    );

  let rule = find(subtotal, currency.id);
  let toBase = 1;
  if (!rule && currency.id !== base.id) {
    if (!rateToBase) return null;
    toBase = rateToBase;
    rule = find(roundMoney(subtotal * toBase, base.code), base.id);
  }
  if (!rule) return null;

  const value = Number(rule.rate_or_amount);
  return rule.commission_type === "POURCENTAGE"
    ? { amount: roundMoney((subtotal * value) / 100, currency.code), rate: value }
    : { amount: roundMoney(value / toBase, currency.code), rate: null };
}

/** Montants des lignes retenues, ou d'une offre seule. Estimation : l'API recalcule tout à l'enregistrement. */
export function estimateOrder(lines: EstimateLine[], context: EstimateContext): Estimate {
  const round = (value: number) => roundMoney(value, context.currency.code);
  const subtotals = lines.map((line) => round(number(line.quantity) * roundMoney(number(line.unit_price), null) - round(number(line.discount_amount))));
  const subtotal = round(subtotals.reduce((sum, value) => sum + value, 0));
  const discount = round(number(context.discount));
  const commission = context.commission === undefined ? commissionFor(subtotal, context) : { amount: number(context.commission), rate: null };

  // L'API refuse une remise supérieure aux montants : aucun total à annoncer.
  const refused = subtotals.some((value) => value < 0) || (subtotal > 0 && discount > subtotal);
  if (!commission || refused) return { subtotal, commission: commission?.amount ?? null, commissionRate: commission?.rate ?? null, total: null, margin: null };

  const net = subtotal > 0 ? Math.max(0, round(subtotal - discount + commission.amount)) : 0;
  const tax = round((net * number(context.taxRate)) / 100);
  const costs = lines.map((line) => lineCost(line, context.currency));

  return {
    subtotal,
    commission: commission.amount,
    commissionRate: commission.rate,
    total: round(net + tax),
    margin: costs.includes(null) ? null : round(net - costs.reduce<number>((sum, cost) => sum + (cost ?? 0), 0)),
  };
}
