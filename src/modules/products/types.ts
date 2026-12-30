import type { Country, Currency, Unit } from "@/modules/reference-data/types";
import type { Attachment } from "@/modules/attachments/types";

export interface ProductCategory {
  id: string;
  parent_id: string | null;
  /** Utilisé dans les références (ELEC) ; seulement sur une catégorie principale. */
  code: string | null;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  /** Présents lorsque la relation a été chargée côté backend (voir `ProductCategoryController::show`) — utilisés par l'arbre déplié du sélecteur de catégorie. */
  parent?: ProductCategory | null;
  children?: ProductCategory[];
  children_count?: number;
  products_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateProductCategoryPayload {
  parent_id?: string;
  code?: string;
  name: string;
  slug: string;
  description?: string;
  /** Fichier téléversé (§ demande frontend : plus de saisie manuelle d'URL) — `image_url` est calculé côté backend à partir de ce fichier, jamais saisi par l'utilisateur. */
  image?: File;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateProductCategoryPayload extends Partial<Omit<CreateProductCategoryPayload, "name" | "slug">> {
  name?: string;
  slug?: string;
  /** Retire le logo existant sans en reteleverser un autre. */
  remove_image?: boolean;
}

export type ProductStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";
export type VariantLevel = "PREMIER_CHOIX" | "DEUXIEME_CHOIX" | "TROISIEME_CHOIX" | "STANDARD";
export type PriceSource = "MANUAL" | "RFQ" | "SUPPLIER_UPDATE" | "INVOICE";

export interface ProductVariant {
  id: string;
  product_id: string;
  primary_image_url: string | null;
  sku: string;
  barcode: string | null;
  name: string;
  level: VariantLevel;
  description: string | null;
  /** Arguments repris automatiquement dans la proforma comparative (Doc/proforma_comparatif_addendum.md). */
  proforma_strengths: string[];
  proforma_weaknesses: string[];
  proforma_recommendation: string | null;
  purchase_price: number;
  purchase_currency: Currency;
  sale_price: number | null;
  sale_currency: Currency | null;
  margin_amount: number | null;
  margin_rate: number | null;
  estimated_weight_kg: number | null;
  estimated_volume_cbm: number | null;
  moq: number | null;
  is_recommended: boolean;
  is_default: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface Product {
  id: string;
  category: ProductCategory | null;
  reference: string;
  name: string;
  slug: string;
  description: string | null;
  status: ProductStatus;
  is_sensitive: boolean;
  sensitivity_reason: string | null;
  default_unit: Unit | null;
  default_weight_kg: number | null;
  default_volume_cbm: number | null;
  min_order_quantity: number | null;
  brand: string | null;
  country_of_origin: Country | null;
  variants_count?: number;
  /**
   * Présent seulement lorsque la relation a été chargée côté backend
   * (`ProductController::index`/`show` chargent tous deux `attachments` —
   * voir commentaire dans le contrôleur). Dériver le visuel principal avec
   * `getPrimaryImage()` (`@/modules/products/utils`) plutôt qu'un champ
   * précalculé `primary_image_url`, qui n'existe pas côté API.
   */
  attachments?: Attachment[];
  variants?: ProductVariant[];
  created_at: string;
  updated_at: string;
}

export interface ProductListFilters {
  page?: number;
  per_page?: number;
  category_id?: string;
  status?: ProductStatus;
  is_sensitive?: boolean;
  search?: string;
}

export interface ProductFormValues {
  category_id?: string;
  /** Absente : attribuée par le serveur selon la catégorie. */
  reference?: string;
  name: string;
  slug: string;
  description?: string | null;
  status: ProductStatus;
  is_sensitive: boolean;
  sensitivity_reason?: string | null;
  default_unit_id?: string | null;
  default_weight_kg?: number | null;
  default_volume_cbm?: number | null;
  min_order_quantity?: number | null;
  brand?: string | null;
  country_of_origin_id?: string | null;
}

export interface VariantFormValues {
  /** Absent : attribué par le serveur à la suite de la référence du produit. */
  sku?: string;
  barcode?: string | null;
  name: string;
  level: VariantLevel;
  description?: string | null;
  proforma_strengths?: string[];
  proforma_weaknesses?: string[];
  proforma_recommendation?: string | null;
  purchase_price: number;
  purchase_currency_id: string;
  sale_price?: number | null;
  sale_currency_id?: string | null;
  margin_amount?: number | null;
  margin_rate?: number | null;
  estimated_weight_kg?: number | null;
  estimated_volume_cbm?: number | null;
  moq?: number | null;
  is_recommended: boolean;
  is_default: boolean;
  is_active: boolean;
  sort_order?: number;
}

export interface VariantSupplierLink {
  id: string;
  supplier: { id: string; company_name: string };
  supplier_sku: string | null;
  unit_price: number;
  currency: Currency;
  moq: number | null;
  lead_time_days: number | null;
  is_preferred: boolean;
  last_quoted_at: string | null;
  notes: string | null;
}

export interface LinkVariantSupplierPayload {
  supplier_id: string;
  supplier_sku?: string | null;
  unit_price: number;
  currency_id: string;
  moq?: number | null;
  lead_time_days?: number | null;
  is_preferred?: boolean;
  last_quoted_at?: string | null;
  notes?: string | null;
}

export interface VariantPriceHistoryEntry {
  id: string;
  supplier: { id: string; company_name: string } | null;
  price: number;
  currency: Currency;
  source: PriceSource;
  effective_date: string;
  created_at: string;
}

export interface RecordVariantPricePayload {
  supplier_id?: string;
  price: number;
  currency_id: string;
  source: PriceSource;
  effective_date: string;
}

export interface WorkbookIssue {
  sheet: string;
  row: number;
  message: string;
}

interface WorkbookCount {
  create: number;
  update: number;
  same: number;
}

/** Bilan d'un fichier Excel, vérifié ou importé (`imported`). */
export interface WorkbookReport {
  imported: boolean;
  products: WorkbookCount;
  variants: WorkbookCount;
  images: number;
  errors_count: number;
  errors: WorkbookIssue[];
  warnings_count: number;
  warnings: WorkbookIssue[];
  rows: { row: number; action: keyof WorkbookCount; name: string; reference: string | null; image: boolean }[];
}
