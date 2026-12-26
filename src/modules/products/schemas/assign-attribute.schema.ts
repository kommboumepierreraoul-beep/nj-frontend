import { z } from "zod";
import { optionalId } from "@/lib/zod";

/** Doc/spec_pages_produits.md § 4, onglet « Attributs personnalisés ». */
export const assignAttributeSchema = z.object({
  product_attribute_id: z.string({ message: "L'attribut est requis." }).uuid({ message: "L'attribut est requis." }),
  product_attribute_value_id: optionalId(),
  custom_value: z.string().max(255).optional().or(z.literal("")),
});

export type AssignAttributeSchema = z.infer<typeof assignAttributeSchema>;
