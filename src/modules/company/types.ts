/**
 * Types du module « Paramètres → Entreprise » (Doc/design_system_maquette_complete.md
 * § 5.10). Miroir direct des `CompanySettingsResource` / `CompanyPaymentMethodResource`
 * / `CurrencyResource` de nj-backend (API livrée le 2026-09-03).
 */

export type PaymentMethodType = "MOBILE_MONEY" | "BANK_TRANSFER" | "CASH" | "OTHER";

export interface CompanySettings {
  id: string;
  legal_name: string;
  tagline: string | null;
  address_line: string;
  representation_line: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  logo_path: string | null;
  logo_url: string | null;
  default_proforma_validity_days: number;
  /** Taux de TVA par défaut appliqué aux nouvelles commandes (Doc/tva_addendum.md). */
  default_tax_rate: number;
  /** Nombre d'offres accepté dans un comparatif. */
  max_comparison_offers: number;
  default_proforma_conditions: string | null;
  default_proforma_production_delay: string | null;
  default_proforma_payment_terms: string | null;
  default_proforma_customs: string | null;
}

export interface CompanySettingsPayload {
  legal_name?: string;
  tagline?: string | null;
  address_line?: string;
  representation_line?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  default_proforma_validity_days?: number;
  default_tax_rate?: number;
  default_proforma_conditions?: string | null;
  default_proforma_production_delay?: string | null;
  default_proforma_payment_terms?: string | null;
  default_proforma_customs?: string | null;
}

export interface CompanyPaymentMethod {
  id: string;
  label: string;
  method_type: PaymentMethodType;
  account_number: string | null;
  account_holder: string | null;
  iban: string | null;
  swift: string | null;
  instructions: string | null;
  is_active: boolean;
  show_on_documents: boolean;
  sort_order: number;
}

export interface CompanyPaymentMethodPayload {
  label: string;
  method_type: PaymentMethodType;
  account_number?: string | null;
  account_holder?: string | null;
  iban?: string | null;
  swift?: string | null;
  instructions?: string | null;
  is_active?: boolean;
  show_on_documents?: boolean;
  sort_order?: number;
}

/** Devise vue depuis l'écran de gestion (avec le dernier taux connu). */
export interface AdminCurrency {
  id: string;
  code: string;
  name: string;
  symbol: string | null;
  is_default: boolean;
  is_active: boolean;
  /** 1 unité de la devise = X dans la devise de l'agence (`base_currency_code`) ; null si aucun taux n'est saisi. */
  latest_rate: string | null;
  base_currency_code: string | null;
  latest_rate_effective_date: string | null;
}

export interface CurrencyPayload {
  code: string;
  name: string;
  symbol?: string | null | null;
  is_default?: boolean;
  is_active?: boolean;
}

export interface ExchangeRatePayload {
  rate: number;
  effective_date: string;
}

/** Taux pratiqué : une marge sur le taux du marché, ou un taux d'achat et un taux de vente. */
export interface ExchangeSetting {
  id: string;
  currency_id: string;
  /** Pays du client ; null pour tous les pays. */
  country_id: string | null;
  margin_percent: number | string | null;
  purchase_rate: number | string | null;
  sale_rate: number | string | null;
}

/** Toujours complet, en modification aussi. */
export interface ExchangeSettingPayload {
  currency_id: string;
  country_id: string | null;
  margin_percent: number | null;
  purchase_rate: number | null;
  sale_rate: number | null;
}

/** Taux proposés par l'API : « 1 from = X to ». `applied_rate` null : taux inconnu ; `margin_percent` null : taux précis. */
export interface ExchangeQuote {
  market_rate: number | string | null;
  applied_rate: number | string | null;
  margin_percent: number | string | null;
}
