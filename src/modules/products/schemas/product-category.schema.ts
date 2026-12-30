import { z } from "zod";
import { optionalId } from "@/lib/zod";

/**
 * Doc/spec_pages_produits.md § 1 — formulaire « Catégorie ».
 *
 * Le logo n'est plus une chaîne saisie ici (§ demande frontend : téléversement
 * réel de fichier, pas d'URL) — il est géré hors de ce schéma, en state local
 * (`File | null`) dans `ProductCategoryFormDialog`, et transmis à l'API via
 * `CreateProductCategoryPayload.image`/`UpdateProductCategoryPayload.image`.
 */
export const productCategorySchema = z.object({
  parent_id: optionalId(),
  code: z.string().regex(/^([A-Za-z0-9]{2,6})?$/, "t.leCodeContient2A6LettresOuChiffres").optional(),
  name: z.string().min(1, "t.leNomEstRequis").max(255),
  slug: z.string().min(1, "t.leSlugEstRequis").max(255),
  description: z.string().optional().or(z.literal("")),
  sort_order: z.coerce.number().int().optional(),
  is_active: z.boolean(),
});

export type ProductCategorySchema = z.infer<typeof productCategorySchema>;
