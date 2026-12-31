import type { Currency } from "@/modules/reference-data/types";
import type { BillingMode } from "@/modules/clients/types";

/**
 * Types du module Commandes clients (Doc/spec_pages_commandes.md). Amorcé
 * avec les enums/résumés réutilisés par le Dashboard ; complété ici avec la
 * fiche commande complète (§2) : lignes, paiements, historique de statut.
 * `BillingMode` est importé du module Clients (même énumération, cf. spec
 * § « Section Commande » : `billing_mode` surcharge ponctuellement le mode
 * par défaut du client).
 */
export type SalesOrderType = "PRODUIT_UNIQUE_MULTI_CHOIX" | "MULTI_PRODUITS" | "PRESTATION_SERVICE";

export type SalesOrderStatus =
  | "BROUILLON"
  | "PROFORMA_ENVOYEE"
  | "CONFIRMEE"
  | "EXPEDIEE"
  | "LIVREE"
  | "ANNULEE";

export type SalesOrderPaymentStatus = "NON_PAYEE" | "PARTIELLEMENT_PAYEE" | "PAYEE";

export type TransportMode = "AERIEN_STANDARD" | "AERIEN_SENSIBLE" | "MARITIME" | "NON_APPLICABLE";

export type SalesOrderPaymentMethod = "ORANGE_MONEY" | "VIREMENT_UBA" | "WAVE" | "MTN_MOMO" | "ESPECES" | "AUTRE";

export type PaymentDirection = "ENCAISSEMENT" | "REMBOURSEMENT";

export type SalesOrderItemType = "PRODUIT" | "SERVICE";

export type CommissionType = "POURCENTAGE" | "FORFAIT";

export interface ClientCategorySummary {
  code: string;
  label: string;
  badge_color: string | null;
  badge_image_url: string | null;
}

export interface SalesOrderClientSummary {
  id: string;
  full_name: string;
  preferred_language: "FR" | "EN" | null;
  category: ClientCategorySummary | null;
}

/** Barème appliqué et figé à la création (§ « Éléments distinctifs » — jamais recalculé). */
export interface CommissionRuleSummary {
  id: string;
  label: string;
}

/** Place d'une offre dans un comparatif, sans lien avec le niveau de sa variante au catalogue. */
export type OfferRank = "PREMIER_CHOIX" | "DEUXIEME_CHOIX" | "TROISIEME_CHOIX" | "QUATRIEME_CHOIX" | "CINQUIEME_CHOIX";

export interface SalesOrderItem {
  id: string;
  item_type: SalesOrderItemType;
  product_variant: { id: string; sku: string; name: string; level: string | null; /** Sur la fiche d'une commande seulement. */ product?: { id: string; name: string; reference: string | null } | null } | null;
  label: string | null;
  description: string | null;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  is_proposed_option: boolean;
  is_selected: boolean;
  /** Attribué par l'API. */
  option_level: OfferRank | null;
  /** Coût d'achat : interne, jamais imprimé sur un document client. */
  supplier_id: string | null;
  supplier?: { id: string; company_name: string } | null;
  purchase_unit_price: number | null;
  purchase_currency_id: string | null;
  purchase_currency?: Currency | null;
  /** Unités de la devise de vente pour 1 unité de la devise d'achat. */
  purchase_exchange_rate: number | null;
  moq: number | null;
  lead_time_days: number | null;
  estimated_weight_kg: number | null;
  estimated_volume_cbm: number | null;
  notes: string | null;
  sort_order: number;
}

/** § 1 « Section Lignes » — création imbriquée en même temps que la commande, ou ajout ultérieur via l'onglet Lignes (§2). */
export interface SalesOrderItemPayload {
  item_type: SalesOrderItemType;
  product_variant_id?: string;
  label?: string;
  description?: string;
  quantity: number;
  unit_price: number;
  discount_amount?: number;
  is_selected?: boolean;
  supplier_id?: string;
  purchase_unit_price?: number;
  purchase_currency_id?: string;
  purchase_exchange_rate?: number;
  moq?: number;
  lead_time_days?: number;
  estimated_weight_kg?: number;
  estimated_volume_cbm?: number;
  notes?: string;
  sort_order?: number;
}

/** § 2 « Modifier une ligne » — `item_type`/`product_variant_id` non modifiables après création. */
export type SalesOrderItemUpdatePayload = {
  [Key in keyof Omit<SalesOrderItemPayload, "item_type" | "product_variant_id">]?: SalesOrderItemPayload[Key] | null;
};

/** Montants d'une offre comme si elle était choisie ; null quand la commission ne peut pas être calculée. */
export interface OptionAmount {
  item_id: string;
  option_level: OfferRank | null;
  commission_amount: number | null;
  tax_amount: number | null;
  total_amount: number | null;
  gross_margin: number | null;
}

export interface SalesOrder {
  id: string;
  reference: string;
  client: SalesOrderClientSummary;
  type: SalesOrderType;
  status: SalesOrderStatus;
  payment_status: SalesOrderPaymentStatus;
  currency: Currency;
  /** Null : mode par défaut du client. */
  billing_mode: BillingMode | null;
  subtotal_amount: number;
  discount_amount: number;
  commission_rule: CommissionRuleSummary | null;
  commission_type: CommissionType | null;
  commission_rate_applied: number | null;
  commission_amount: number | null;
  /** Montant propre à cette commande ; null : règle habituelle. */
  custom_commission_amount: number | null;
  /** TVA (Doc/tva_addendum.md) — `tax_rate` null = aucune TVA ; `total_amount` inclut `tax_amount`. */
  tax_rate: number | null;
  tax_amount: number;
  total_amount: number;
  /** Cumul des avoirs émis (Doc/spec_pages_factures.md § « Éléments distinctifs ») — déduit du solde restant dû, peut à lui seul faire passer `payment_status` à `PAYEE` sans encaissement. */
  credited_amount: number;
  transport_mode: TransportMode | null;
  carrier_name: string | null;
  tracking_number: string | null;
  estimated_weight_kg: number | null;
  estimated_volume_cbm: number | null;
  actual_weight_kg: number | null;
  actual_volume_cbm: number | null;
  order_date: string;
  validity_days: number | null;
  valid_until: string | null;
  /** Demande du client, telle qu'il l'a exprimée. */
  need: string | null;
  /** Hors transport. Null tant que rien n'est choisi ou qu'un coût d'achat manque. */
  gross_margin?: number | null;
  /** Comparatifs uniquement. */
  option_amounts?: OptionAmount[];
  notes: string | null;
  internal_notes: string | null;
  confirmed_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  closed_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  items?: SalesOrderItem[];
  payments?: Pick<SalesOrderPayment, "is_voided" | "direction" | "amount">[];
  created_at: string;
  updated_at: string;
}

export interface SalesOrderListFilters {
  page?: number;
  per_page?: number;
  client_id?: string;
  status?: SalesOrderStatus;
  payment_status?: SalesOrderPaymentStatus;
  type?: SalesOrderType;
  search?: string;
}

/** § 1 « Formulaire Nouvelle commande » — commande + lignes créées en une seule fois. */
export interface SalesOrderCreatePayload {
  client_id: string;
  type: SalesOrderType;
  currency_id: string;
  billing_mode?: BillingMode;
  discount_amount?: number;
  custom_commission_amount?: number;
  transport_mode?: TransportMode;
  carrier_name?: string;
  tracking_number?: string;
  order_date: string;
  validity_days?: number;
  need?: string;
  notes?: string;
  internal_notes?: string;
  /** TVA (Doc/tva_addendum.md) — omis => défaut société, 0 => aucune TVA. */
  tax_rate?: number;
  items: SalesOrderItemPayload[];
}

/** § 1 « Formulaire Modifier la commande » — champs logistiques uniquement, montants/lignes gérés depuis la fiche (§2). */
export interface SalesOrderUpdatePayload {
  billing_mode?: BillingMode | null;
  transport_mode?: TransportMode | null;
  estimated_weight_kg?: number | null;
  estimated_volume_cbm?: number | null;
  actual_weight_kg?: number | null;
  actual_volume_cbm?: number | null;
  carrier_name?: string | null;
  tracking_number?: string | null;
  need?: string | null;
  notes?: string | null;
  internal_notes?: string | null;
  /** TVA (Doc/tva_addendum.md) — recalcule tax_amount/total_amount sur le snapshot de montants courant. */
  tax_rate?: number | null;
  custom_commission_amount?: number | null;
}

export interface ChangeStatusPayload {
  status: SalesOrderStatus;
  reason?: string;
}

export interface SalesOrderStatusHistoryEntry {
  id: string;
  from_status: SalesOrderStatus | null;
  to_status: SalesOrderStatus;
  reason: string | null;
  changed_by: { id: string; full_name: string } | null;
  created_at: string;
}

export interface SalesOrderPayment {
  id: string;
  direction: PaymentDirection;
  amount: number;
  currency: Currency;
  payment_method: SalesOrderPaymentMethod;
  invoice_id: string | null;
  external_reference: string | null;
  receipt_number: string;
  /** Reçu PDF de l'encaissement, s'il existe. */
  receipt_id?: string | null;
  paid_at: string;
  is_voided: boolean;
  voided_reason: string | null;
  notes: string | null;
  created_at: string;
}

/** Contexte commande/client, présent uniquement sur le registre transverse (§ ci-dessous). */
export interface SalesOrderPaymentOrderSummary {
  id: string;
  reference: string;
  client: { id: string; full_name: string } | null;
}

export interface SalesOrderPaymentWithOrder extends SalesOrderPayment {
  sales_order: SalesOrderPaymentOrderSummary;
}

/**
 * Doc/design_system_maquette_complete.md § 6.2 « Paiements (registre transverse) » —
 * GET /sales-order-payments, seul endpoint qui agrège les mouvements de toutes les
 * commandes (les autres routes de paiement restent rattachées à une commande ou un
 * document précis).
 */
export interface SalesOrderPaymentListFilters {
  page?: number;
  per_page?: number;
  direction?: PaymentDirection;
  payment_method?: SalesOrderPaymentMethod;
  is_voided?: boolean;
  client_id?: string;
  currency_id?: string;
  search?: string;
  paid_from?: string;
  paid_to?: string;
}

/** Un total par devise — jamais toutes devises confondues (cf. commentaire backend). */
export interface SalesOrderPaymentCurrencyTotal {
  currency_id: string;
  currency_code: string;
  gross_collected: number;
  total_refunded: number;
  net: number;
}

export interface SalesOrderPaymentRegistryMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  totals_by_currency: SalesOrderPaymentCurrencyTotal[];
}

export interface SalesOrderPaymentRegistryResponse {
  data: SalesOrderPaymentWithOrder[];
  meta: SalesOrderPaymentRegistryMeta;
}

/** § « Onglet Paiements » — sert aussi bien à un `ENCAISSEMENT` qu'à un `REMBOURSEMENT` (maj 2026-08-18). */
export interface RecordPaymentPayload {
  direction?: PaymentDirection;
  amount: number;
  currency_id: string;
  payment_method: SalesOrderPaymentMethod;
  invoice_id?: string;
  external_reference?: string;
  paid_at: string;
  notes?: string;
}

export interface VoidPaymentPayload {
  voided_reason: string;
}

/** Réponse à l'enregistrement d'un paiement : `missing_documents` liste les documents que l'API n'a pas pu produire. */
/** `idempotency_key` : un même mouvement renvoyé n'est enregistré qu'une fois. */
export interface PaymentSafety {
  idempotency_key: string;
  confirm_overpayment?: true;
}

export interface RecordedPayment {
  data: SalesOrderPayment;
  missing_documents?: ("FACTURE" | "RECU")[];
}
