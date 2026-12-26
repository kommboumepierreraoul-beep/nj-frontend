import { z } from "zod";
import { optionalId, optionalNumber } from "@/lib/zod";
import { translate } from "@/i18n/translate";

/**
 * Reprend le formulaire « Client » (Doc/spec_pages_clients.md § 3). La règle
 * "custom_commission_rate obligatoire si has_custom_commission" est appliquée
 * en `superRefine` plutôt qu'un champ conditionnel côté zod natif.
 */
export const clientSchema = z
  .object({
    client_type: z.enum(["PARTICULIER", "ENTREPRISE"]),
    full_name: z.string().min(1, "Le nom complet est requis.").max(255),
    legal_name: z.string().max(255).optional().or(z.literal("")),
    category_id: optionalId(),
    country_id: optionalId(),
    city: z.string().max(255).optional().or(z.literal("")),
    region: z.string().max(255).optional().or(z.literal("")),
    address_line: z.string().optional().or(z.literal("")),
    preferred_currency_id: optionalId(),
    preferred_language: z.enum(["FR", "EN"]),
    referred_by_client_id: optionalId(),
    billing_mode: z.enum(["COMMISSION_VISIBLE", "PRIX_GLOBAL"]),
    has_custom_commission: z.boolean(),
    custom_commission_rate: optionalNumber(z.coerce.number()),
    proforma_validity_days: optionalNumber(z.coerce.number().int().min(1, "Au moins 1.")),
    status: z.enum(["ACTIF", "INACTIF", "VIP", "BLOQUE"]),
    internal_notes: z.string().optional().or(z.literal("")),
  })
  .superRefine((values, ctx) => {
    if (!values.has_custom_commission) return;
    if (values.custom_commission_rate === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["custom_commission_rate"],
        message: "Requis lorsque la commission dérogatoire est activée.",
      });
    } else if (values.custom_commission_rate < 0 || values.custom_commission_rate > 100) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["custom_commission_rate"], message: translate("form.error.percent") });
    }
  });

export type ClientSchema = z.infer<typeof clientSchema>;
