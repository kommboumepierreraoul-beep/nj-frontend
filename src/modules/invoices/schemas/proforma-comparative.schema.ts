import { z } from "zod";

/**
 * Doc/proforma_comparatif_addendum.md § 1 + `ProformaController::
 * buildComparatifOptions()` + `resources/views/pdf/invoice_proforma_comparatif.
 * blade.php` — forme réelle de `proposal_details` : une entrée par offre
 * (sa place dans le comparatif), chacune avec « Points forts »/« Points d'attention »
 * (une entrée par ligne saisie, transformée en tableau par le dialogue —
 * `Invoice.php` caste `proposal_details` en `array`, le gabarit itère avec
 * `@foreach ... as $point`) et une recommandation en texte libre, plus un bloc
 * « Notes / conditions » à 4 champs fixes repris tels quels par le gabarit
 * (`notes.conditions_commerciales`/`delai_production`/`paiement`/
 * `douane_livraison`). Tout est facultatif : le formulaire peut rester vide
 * (réémission possible plus tard avec le contenu complété).
 */
export const proformaComparativeSchema = z.object({
  offers: z.record(z.object({ points_forts: z.string().optional(), points_attention: z.string().optional(), recommandation: z.string().optional() })).optional(),
  conditions_commerciales: z.string().optional().or(z.literal("")),
  delai_production: z.string().optional().or(z.literal("")),
  paiement: z.string().optional().or(z.literal("")),
  douane_livraison: z.string().optional().or(z.literal("")),
});

export type ProformaComparativeSchema = z.infer<typeof proformaComparativeSchema>;
