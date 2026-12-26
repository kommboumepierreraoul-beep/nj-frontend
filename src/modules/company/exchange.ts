type Rate = number | string | null | undefined;

export interface ExchangeRule {
  margin_percent?: Rate;
  purchase_rate?: Rate;
  sale_rate?: Rate;
}

const positive = (value: Rate) => (Number(value) > 0 ? Number(value) : null);

/**
 * Taux pratiqués pour une unité de la devise, dans la devise de l'agence : ceux de l'API, pour
 * l'aperçu. Un taux précis se passe du taux du marché ; une marge, non.
 */
export function appliedRates(marketRate: Rate, rule: ExchangeRule): { purchase: number | null; sale: number | null } {
  if (positive(rule.purchase_rate) || positive(rule.sale_rate)) return { purchase: positive(rule.purchase_rate), sale: positive(rule.sale_rate) };
  const market = positive(marketRate);
  const margin = Number(rule.margin_percent ?? 0);
  if (market === null || !(margin >= 0 && margin < 100)) return { purchase: null, sale: null };
  return { purchase: market * (1 + margin / 100), sale: market * (1 - margin / 100) };
}
