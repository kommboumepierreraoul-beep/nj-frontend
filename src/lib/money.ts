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

/** Décimales d'usage d'une devise, deux au plus comme dans l'API ; deux si elle est inconnue. */
export function currencyDecimals(currency: string | null | undefined): number {
  try {
    return Math.min(2, new Intl.NumberFormat("fr", { style: "currency", currency: currency ?? "USD" }).resolvedOptions().maximumFractionDigits ?? 2);
  } catch {
    return 2;
  }
}

/** Reste à payer, arrondi aux décimales de la devise : un ancien total de 1 000,31 FCFA réglé 1 000 ne doit plus rien. */
export function remainingDue(total: number, collected: number, credited: number, currency: string | null | undefined): number {
  const unit = 10 ** currencyDecimals(currency);
  return Math.max(0, Math.round((total - collected - credited) * unit) / unit);
}

/** Pas de saisie d'un montant : pas de centimes en XAF ou XOF, sauf si `saved`, déjà enregistré, en a (le formulaire serait bloqué). */
export function amountStep(currency: string | null | undefined, saved?: number | string | null): number {
  return currencyDecimals(currency) === 0 && Number.isInteger(Number(saved ?? 0)) ? 1 : 0.01;
}

/** Arrondi d'un montant à sa devise, comme dans l'API ; quinze chiffres d'abord, car 1,005 × 100 donne 100,49999… */
export function roundMoney(value: number, currency: string | null | undefined): number {
  const unit = 10 ** currencyDecimals(currency);
  return (Math.sign(value) * Math.round(Number((Math.abs(value) * unit).toPrecision(15)))) / unit;
}
