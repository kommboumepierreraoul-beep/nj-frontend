/** Montant dans sa devise, avec les décimales d'usage de celle-ci : 0 pour XAF, XOF ou JPY, 2 pour USD ou CNY. */
export function formatMoney(value: number, currency: string | null | undefined, locale: string): string {
  // Devise inconnue : le nombre seul, jamais une devise supposée.
  if (!currency) return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
  } catch {
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)} ${currency}`;
  }
}

/** Taux de change : au moins deux décimales, et assez de chiffres pour qu'un petit taux ne s'affiche jamais 0,00. */
export function formatExchangeRate(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, value < 1 ? { maximumSignificantDigits: 5 } : { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);
}
