import { z } from "zod";
import { optionalId, optionalNumber } from "@/lib/zod";

/** Doc/spec_pages_produits.md § 3 — formulaire « Variante ». */
export const variantSchema = z.object({
  sku: z.string().min(1, "Le SKU est requis.").max(255),
  barcode: z.string().max(255).optional().or(z.literal("")),
  name: z.string().min(1, "Le nom est requis.").max(255),
  level: z.enum(["PREMIER_CHOIX", "DEUXIEME_CHOIX", "TROISIEME_CHOIX", "STANDARD"]),
  description: z.string().optional().or(z.literal("")),
  purchase_price: z.coerce.number().min(0, "Doit être positif."),
  purchase_currency_id: z.string({ message: "La devise d'achat est requise." }).uuid({ message: "La devise d'achat est requise." }),
  sale_price: optionalNumber(),
  sale_currency_id: optionalId(),
  margin_amount: optionalNumber(z.coerce.number()),
  margin_rate: optionalNumber(z.coerce.number()),
  estimated_weight_kg: optionalNumber(),
  estimated_volume_cbm: optionalNumber(),
  moq: optionalNumber(z.coerce.number().int().min(1, "Au moins 1.")),
  is_recommended: z.boolean(),
  is_default: z.boolean(),
  is_active: z.boolean(),
  sort_order: z.coerce.number().int().optional(),
  // Arguments repris automatiquement dans la proforma comparative
  // (Doc/proforma_comparatif_addendum.md) : saisis « un par ligne » dans le
  // formulaire, convertis en tableau à l'envoi.
  proforma_strengths: z.string().optional().or(z.literal("")),
  proforma_weaknesses: z.string().optional().or(z.literal("")),
  proforma_recommendation: z.string().max(2000).optional().or(z.literal("")),
});

export type VariantSchema = z.infer<typeof variantSchema>;
