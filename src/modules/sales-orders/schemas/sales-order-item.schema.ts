import { z } from "zod";
import { optionalId, optionalNumber } from "@/lib/zod";

export const salesOrderItemSchema = z
  .object({
    item_type: z.enum(["PRODUIT", "SERVICE"]),
    product_variant_id: optionalId(),
    label: z.string().max(255).optional(),
    description: z.string().optional(),
    quantity: z.coerce.number().min(0.01, "t.doitEtreSuperieureA0"),
    unit_price: z.coerce.number().min(0, "t.doitEtrePositif"),
    discount_amount: optionalNumber(),
    supplier_id: optionalId(),
    purchase_unit_price: optionalNumber(),
    purchase_currency_id: optionalId(),
    purchase_exchange_rate: optionalNumber(z.coerce.number().positive("t.doitEtreSuperieurA0")),
    moq: optionalNumber(z.coerce.number().int().min(1, "Au moins 1.")),
    lead_time_days: optionalNumber(z.coerce.number().int().min(0)),
    notes: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    if (!values.label && !values.product_variant_id) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["label"], message: "t.indiquezUnLibelleOuChoisissezUnProduitDuCatalogue" });
    }
  });

/** Une ligne se saisit toujours dans `items[n]` : même composant à la création et depuis la fiche. */
export const salesOrderItemsSchema = z.object({ items: z.array(salesOrderItemSchema).min(1, "t.auMoinsUneLigneEstRequise") });

export type SalesOrderItemSchema = z.infer<typeof salesOrderItemSchema>;
export type SalesOrderItemsSchema = z.infer<typeof salesOrderItemsSchema>;
