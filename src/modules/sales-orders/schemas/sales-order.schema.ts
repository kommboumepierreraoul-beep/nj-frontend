import { z } from "zod";
import { optionalNumber } from "@/lib/zod";
import { salesOrderItemSchema } from "./sales-order-item.schema";

/**
 * Doc/spec_pages_commandes.md § 1 « Formulaire Nouvelle commande » — la
 * commande et ses lignes se créent en une seule fois (création imbriquée).
 * Le `type` pilote uniquement l'affichage/le verrouillage de la section
 * Lignes côté composant (`item_type` verrouillé selon `type`, voir la note
 * « item_type » de la spec) ; la validation zod reste la même pour les 3
 * types, au moins une ligne étant toujours requise.
 */
export const salesOrderSchema = z.object({
  client_id: z.string({ message: "t.leClientEstRequis" }).uuid({ message: "t.leClientEstRequis" }),
  type: z.enum(["PRODUIT_UNIQUE_MULTI_CHOIX", "MULTI_PRODUITS", "PRESTATION_SERVICE"]),
  currency_id: z.string({ message: "t.laDeviseEstRequise" }).uuid({ message: "t.laDeviseEstRequise" }),
  billing_mode: z.enum(["COMMISSION_VISIBLE", "PRIX_GLOBAL"]).optional(),
  discount_amount: optionalNumber(),
  custom_commission_amount: optionalNumber(),
  // TVA (Doc/tva_addendum.md) — taux unique. Le champ du formulaire est pré-rempli avec
  // la valeur par défaut société ; 0 => aucune TVA.
  tax_rate: optionalNumber(z.coerce.number().min(0).max(100)),
  transport_mode: z.enum(["AERIEN_STANDARD", "AERIEN_SENSIBLE", "MARITIME", "NON_APPLICABLE"]).optional(),
  carrier_name: z.string().max(255).optional().or(z.literal("")),
  tracking_number: z.string().max(255).optional().or(z.literal("")),
  order_date: z.string().min(1, "t.laDateDeCommandeEstRequise"),
  validity_days: optionalNumber(z.coerce.number().int().min(1)),
  need: z.string().max(255).optional(),
  notes: z.string().optional().or(z.literal("")),
  internal_notes: z.string().optional().or(z.literal("")),
  items: z.array(salesOrderItemSchema).min(1, "t.auMoinsUneLigneEstRequise"),
});

export type SalesOrderSchema = z.infer<typeof salesOrderSchema>;
