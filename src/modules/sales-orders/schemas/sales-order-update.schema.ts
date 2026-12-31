import { z } from "zod";
import { optionalNumber } from "@/lib/zod";

/** Doc/spec_pages_commandes.md § 1 « Formulaire Modifier la commande » — champs logistiques uniquement, montants/lignes gérés depuis la fiche (§2). */
export const salesOrderUpdateSchema = z.object({
  billing_mode: z.enum(["COMMISSION_VISIBLE", "PRIX_GLOBAL"]).optional(),
  transport_mode: z.enum(["AERIEN_STANDARD", "AERIEN_SENSIBLE", "MARITIME", "NON_APPLICABLE"]).optional(),
  estimated_weight_kg: optionalNumber(),
  estimated_volume_cbm: optionalNumber(),
  actual_weight_kg: optionalNumber(),
  actual_volume_cbm: optionalNumber(),
  carrier_name: z.string().max(255).optional().or(z.literal("")),
  tracking_number: z.string().max(255).optional().or(z.literal("")),
  need: z.string().max(255).optional(),
  notes: z.string().optional().or(z.literal("")),
  internal_notes: z.string().optional().or(z.literal("")),
  // TVA ajustable tant que la commande vit (Doc/tva_addendum.md) — recalcule
  // tax_amount/total_amount. 0 => aucune TVA.
  tax_rate: optionalNumber(z.coerce.number().min(0).max(100)),
  custom_commission_amount: optionalNumber(),
});

export type SalesOrderUpdateSchema = z.infer<typeof salesOrderUpdateSchema>;
