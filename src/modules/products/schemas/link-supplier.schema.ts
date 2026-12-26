import { z } from "zod";
import { optionalNumber } from "@/lib/zod";

/** Doc/spec_pages_produits.md § 4, onglet « Fournisseurs liés ». */
export const linkSupplierSchema = z.object({
  supplier_id: z.string({ message: "Le fournisseur est requis." }).uuid({ message: "Le fournisseur est requis." }),
  supplier_sku: z.string().max(255).optional().or(z.literal("")),
  unit_price: z.coerce.number().min(0, "Doit être positif."),
  currency_id: z.string({ message: "La devise est requise." }).uuid({ message: "La devise est requise." }),
  moq: optionalNumber(z.coerce.number().int().min(1, "Au moins 1.")),
  lead_time_days: optionalNumber(z.coerce.number().int().min(0)),
  is_preferred: z.boolean(),
  last_quoted_at: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export type LinkSupplierSchema = z.infer<typeof linkSupplierSchema>;
