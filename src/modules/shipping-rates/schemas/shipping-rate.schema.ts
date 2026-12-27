import { z } from "zod";
import { optionalNumber } from "@/lib/zod";

/** Doc/spec_pages_factures.md § 2 « Formulaire Palier de tarif de transport » — `max_quantity > min_quantity` validé à la création (spec précise "création uniquement", non redemandé à l'édition côté API — vérifié ici dans les deux cas par simplicité, sans effet bloquant côté serveur en édition). */
export const shippingRateSchema = z
  .object({
    mode: z.enum(["AERIEN", "MARITIME"]),
    min_quantity: z.coerce.number().min(0, "t.doitEtrePositifOuNul"),
    max_quantity: optionalNumber(),
    rate: z.coerce.number().min(0, "t.doitEtrePositifOuNul"),
    currency_id: z.string({ message: "t.laDeviseEstRequise" }).uuid({ message: "t.laDeviseEstRequise" }),
    unit: z.string().min(1, "t.lUniteEstRequise").max(20),
    lead_time_label: z.string().min(1, "t.leDelaiIndicatifEstRequis").max(255),
    is_active: z.boolean().optional(),
    sort_order: z.coerce.number().int().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.max_quantity !== undefined && !Number.isNaN(values.max_quantity) && values.max_quantity <= values.min_quantity) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["max_quantity"], message: "t.doitEtreStrictementSuperieurALaQuantiteMinimum" });
    }
  });

export type ShippingRateSchema = z.infer<typeof shippingRateSchema>;
