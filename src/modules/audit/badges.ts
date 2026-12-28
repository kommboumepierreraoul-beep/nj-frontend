import { Package, Receipt, ShieldCheck, ShoppingCart, Truck, Users, Paperclip, type LucideIcon } from "lucide-react";
import type { BadgeProps } from "@/components/ui/badge";
import type { AuditEntityType, AuditModule } from "./types";
import { translate } from "@/i18n/translate";

/** Doc/spec_pages_audit.md § 1.1 — un module ne part jamais dans la requête API (`entity_type` seul le fait) : sert uniquement à présélectionner la liste des `entity_type` du sélecteur suivant (option (a) recommandée par la spec). */
export const MODULE_ENTITY_TYPES: Record<AuditModule, AuditEntityType[]> = {
  users: ["User", "OrganizationInvitation"],
  sales_orders: ["SalesOrder", "CommissionRule", "ExchangeSetting", "ShippingRate"],
  invoices: ["Invoice"],
  products: ["ProductCategory", "Product", "ProductAttribute", "ProductAttributeValue", "ProductVariant", "ProductVariantAttributeValue", "ProductSupplier", "ProductPriceHistory", "Tag"],
  suppliers: ["Supplier", "SupplierContact", "SupplierBankAccount", "SupplierDocument", "SupplierEvaluation", "SupplierCommunicationLog", "Rfq", "RfqItem", "RfqSupplier", "RfqSupplierQuote", "PurchaseOrder", "PurchaseOrderItem"],
  clients: ["ClientCategory", "ClientContact", "Client", "ContactChannelType"],
  attachments: ["Attachment"],
};

export const MODULE_LABELS: Record<AuditModule, string> = {
  get users() { return translate("badge.audit.module.users"); },
  get sales_orders() { return translate("badge.audit.module.sales_orders"); },
  get invoices() { return translate("badge.audit.module.invoices"); },
  get products() { return translate("badge.audit.module.products"); },
  get suppliers() { return translate("badge.audit.module.suppliers"); },
  get clients() { return translate("badge.audit.module.clients"); },
  get attachments() { return translate("badge.audit.module.attachments"); },
};

export const MODULE_TONES: Record<AuditModule, NonNullable<BadgeProps["tone"]>> = {
  users: "accent",
  sales_orders: "warning",
  invoices: "success",
  products: "products",
  suppliers: "suppliers",
  clients: "clients",
  attachments: "neutral",
};

/** Icône du badge « Module » (NJ Global Trade Audit.dc.html ligne 580) — reprend les icônes déjà associées à chaque module dans la navigation (`src/config/nav-icons.tsx`) plutôt que d'en inventer de nouvelles ; « Pièces jointes » n'a pas d'entrée de menu dédiée, `Paperclip` est le seul ajout propre à ce module. */
export const MODULE_ICONS: Record<AuditModule, LucideIcon> = {
  users: ShieldCheck,
  sales_orders: ShoppingCart,
  invoices: Receipt,
  products: Package,
  suppliers: Truck,
  clients: Users,
  attachments: Paperclip,
};

/** Libellés FR singuliers (§ note sous le tableau 1.2 : sert à générer « <Entité> créé(e)/modifié(e)/supprimé(e) » pour les ~70 combinaisons génériques non listées à la main). */
export const ENTITY_TYPE_LABELS: Record<AuditEntityType, string> = {
  get User() { return translate("badge.audit.entityType.User"); },
  get OrganizationInvitation() { return translate("badge.audit.entityType.OrganizationInvitation"); },
  get SalesOrder() { return translate("badge.audit.entityType.SalesOrder"); },
  get CommissionRule() { return translate("badge.audit.entityType.CommissionRule"); },
  get ExchangeSetting() { return translate("badge.audit.entityType.ExchangeSetting"); },
  get ShippingRate() { return translate("badge.audit.entityType.ShippingRate"); },
  get Invoice() { return translate("badge.audit.entityType.Invoice"); },
  get ProductCategory() { return translate("badge.audit.entityType.ProductCategory"); },
  get Product() { return translate("badge.audit.entityType.Product"); },
  get ProductAttribute() { return translate("badge.audit.entityType.ProductAttribute"); },
  get ProductAttributeValue() { return translate("badge.audit.entityType.ProductAttributeValue"); },
  get ProductVariant() { return translate("badge.audit.entityType.ProductVariant"); },
  get ProductVariantAttributeValue() { return translate("badge.audit.entityType.ProductVariantAttributeValue"); },
  get ProductSupplier() { return translate("badge.audit.entityType.ProductSupplier"); },
  get ProductPriceHistory() { return translate("badge.audit.entityType.ProductPriceHistory"); },
  get Tag() { return translate("badge.audit.entityType.Tag"); },
  get Supplier() { return translate("badge.audit.entityType.Supplier"); },
  get SupplierContact() { return translate("badge.audit.entityType.SupplierContact"); },
  get SupplierBankAccount() { return translate("badge.audit.entityType.SupplierBankAccount"); },
  get SupplierDocument() { return translate("badge.audit.entityType.SupplierDocument"); },
  get SupplierEvaluation() { return translate("badge.audit.entityType.SupplierEvaluation"); },
  get SupplierCommunicationLog() { return translate("badge.audit.entityType.SupplierCommunicationLog"); },
  get Rfq() { return translate("badge.audit.entityType.Rfq"); },
  get RfqItem() { return translate("badge.audit.entityType.RfqItem"); },
  get RfqSupplier() { return translate("badge.audit.entityType.RfqSupplier"); },
  get RfqSupplierQuote() { return translate("badge.audit.entityType.RfqSupplierQuote"); },
  get PurchaseOrder() { return translate("badge.audit.entityType.PurchaseOrder"); },
  get PurchaseOrderItem() { return translate("badge.audit.entityType.PurchaseOrderItem"); },
  get ClientCategory() { return translate("badge.audit.entityType.ClientCategory"); },
  get ClientContact() { return translate("badge.audit.entityType.ClientContact"); },
  get Client() { return translate("badge.audit.entityType.Client"); },
  get ContactChannelType() { return translate("badge.audit.entityType.ContactChannelType"); },
  get Attachment() { return translate("badge.audit.entityType.Attachment"); },
};

export function entityTypeToModule(entityType: AuditEntityType): AuditModule {
  const entry = (Object.entries(MODULE_ENTITY_TYPES) as [AuditModule, AuditEntityType[]][]).find(([, types]) => types.includes(entityType));
  return entry ? entry[0] : "attachments";
}

/** Doc/spec_pages_audit.md § 1.2 — actions « métier » au-delà de created/updated/deleted, à écrire à la main. */
const NAMED_ACTION_LABELS: Record<string, string> = {
  get "user.invited"() { return translate("badge.audit.action.user.invited"); },
  get "user.invitation_cancelled"() { return translate("badge.audit.action.user.invitation_cancelled"); },
  get "user.joined"() { return translate("badge.audit.action.user.joined"); },
  get "user.removed"() { return translate("badge.audit.action.user.removed"); },
  get "user.status_changed"() { return translate("badge.audit.action.user.status_changed"); },
  get "user.permissions_updated"() { return translate("badge.audit.action.user.permissions_updated"); },
  get "user.sessions_revoked"() { return translate("badge.audit.action.user.sessions_revoked"); },
  get "sales_order.status_changed"() { return translate("badge.audit.action.sales_order.status_changed"); },
  get "sales_order.cancelled"() { return translate("badge.audit.action.sales_order.cancelled"); },
  get "sales_order.payment_recorded"() { return translate("badge.audit.action.sales_order.payment_recorded"); },
  get "sales_order.refund_recorded"() { return translate("badge.audit.action.sales_order.refund_recorded"); },
  get "sales_order.payment_voided"() { return translate("badge.audit.action.sales_order.payment_voided"); },
  get "invoice.issued"() { return translate("badge.audit.action.invoice.issued"); },
  get "invoice.superseded"() { return translate("badge.audit.action.invoice.superseded"); },
  get "invoice.credit_note_issued"() { return translate("badge.audit.action.invoice.credit_note_issued"); },
  get "invoice.attachment_deleted"() { return translate("badge.audit.action.invoice.attachment_deleted"); },
  get "product.tags_synced"() { return translate("badge.audit.action.product.tags_synced"); },
  get "product_price_history.recorded"() { return translate("badge.audit.action.product_price_history.recorded"); },
  get "supplier.verified"() { return translate("badge.audit.action.supplier.verified"); },
  get "supplier.blacklist_updated"() { return translate("badge.audit.action.supplier.blacklist_updated"); },
  get "rfq_supplier_quote.selected"() { return translate("badge.audit.action.rfq_supplier_quote.selected"); },
  get "client.status_changed"() { return translate("badge.audit.action.client.status_changed"); },
  get "client.value_segment_changed"() { return translate("badge.audit.action.client.value_segment_changed"); },
  get "client.tags_synced"() { return translate("badge.audit.action.client.tags_synced"); },
};

/** Actions « user.* » portées par l'invitation, pas par le compte. */
const INVITATION_ACTIONS = ["user.invited", "user.invitation_cancelled"];

/** `PascalCase` → `snake_case`, pour reconstruire la clé technique `<entité>.<verbe>` (convention backend systématique). */
export function toSnakeCase(pascal: string): string {
  return pascal.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
}

/** Toutes les actions possibles pour un `entity_type` donné : générique (created/updated/deleted) + spécifiques trouvées dans le dictionnaire. `ProductPriceHistory` n'a que `.recorded` (historique immuable), traité comme cas particulier. */
export function actionsForEntityType(entityType: AuditEntityType): { value: string; label: string }[] {
  if (entityType === "OrganizationInvitation") return INVITATION_ACTIONS.map((value) => ({ value, label: NAMED_ACTION_LABELS[value] }));
  const prefix = toSnakeCase(entityType);
  const isImmutableHistory = entityType === "ProductPriceHistory";
  const generic = isImmutableHistory ? [] : ["created", "updated", "deleted"].map((verb) => ({ value: `${prefix}.${verb}`, label: resolveActionLabel(entityType, `${prefix}.${verb}`) }));
  const named = Object.keys(NAMED_ACTION_LABELS)
    .filter((key) => key.startsWith(`${prefix}.`) && !INVITATION_ACTIONS.includes(key) && !generic.some((g) => g.value === key))
    .map((key) => ({ value: key, label: NAMED_ACTION_LABELS[key] }));
  return [...generic, ...named];
}

/** Libellé FR d'une action : dictionnaire nommé en priorité, sinon génération « <Entité> créé(e)/modifié(e)/supprimé(e) » à partir du suffixe. */
export function resolveActionLabel(entityType: AuditEntityType, action: string): string {
  if (NAMED_ACTION_LABELS[action]) return NAMED_ACTION_LABELS[action];
  const label = ENTITY_TYPE_LABELS[entityType];
  if (action.endsWith(".created")) return translate("badge.audit.action.created", { label });
  if (action.endsWith(".updated")) return translate("badge.audit.action.updated", { label });
  if (action.endsWith(".deleted")) return translate("badge.audit.action.deleted", { label });
  return action;
}

const SNAKE_TO_ENTITY_TYPE: Record<string, AuditEntityType> = Object.fromEntries(
  (Object.keys(ENTITY_TYPE_LABELS) as AuditEntityType[]).map((entityType) => [toSnakeCase(entityType), entityType]),
);

/**
 * Doc/spec_pages_analyse_flux.md § « Actions par type » — réutilise le
 * dictionnaire `action` → libellé FR défini ici pour l'onglet Flux d'activité,
 * qui ne dispose que de la clé technique `action` (pas de `entity_type`
 * associé dans cette réponse-là) : on retrouve l'entité à partir du préfixe.
 */
export function resolveActionLabelByKey(action: string): string {
  if (NAMED_ACTION_LABELS[action]) return NAMED_ACTION_LABELS[action];
  const lastDot = action.lastIndexOf(".");
  if (lastDot === -1) return action;
  const entityType = SNAKE_TO_ENTITY_TYPE[action.slice(0, lastDot)];
  return entityType ? resolveActionLabel(entityType, action) : action;
}
