import { z } from "zod";
import { optionalId } from "@/lib/zod";

/** Doc/spec_pages_produits.md § 4, onglet « Historique des prix ». */
export const recordPriceSchema = z.object({
  supplier_id: optionalId(),
  price: z.coerce.number().min(0, "t.doitEtrePositif"),
  currency_id: z.string({ message: "t.laDeviseEstRequise" }).uuid({ message: "t.laDeviseEstRequise" }),
  source: z.enum(["MANUAL", "RFQ", "SUPPLIER_UPDATE", "INVOICE"]),
  effective_date: z.string().min(1, "t.laDateEstRequise"),
});

export type RecordPriceSchema = z.infer<typeof recordPriceSchema>;
