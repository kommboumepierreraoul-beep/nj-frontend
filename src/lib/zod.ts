import { z } from "zod";
import { translate } from "@/i18n/translate";

/** Champ numérique facultatif : une saisie vide vaut « non renseigné », pas 0. */
export function optionalNumber(schema: z.ZodNumber = z.coerce.number().min(0)) {
  return z.preprocess((value) => (value === "" || value === null ? undefined : value), schema.optional()) as unknown as z.ZodType<
    number | undefined,
    z.ZodTypeDef,
    number | undefined
  >;
}

/** Identifiant facultatif (UUID) : une liste laissée vide vaut « non renseigné ». */
export function optionalId() {
  return z.preprocess((value) => (value === "" || value === null ? undefined : value), z.string().uuid().optional()) as unknown as z.ZodType<
    string | undefined,
    z.ZodTypeDef,
    string | undefined
  >;
}

/** Messages par défaut des formulaires : ceux de Zod sont en anglais et techniques. */
z.setErrorMap((issue) => {
  if (issue.code === "invalid_type" && ["undefined", "null", "nan"].includes(issue.received)) return { message: translate("form.error.required") };
  if (issue.code === "too_small" && issue.type === "string") return { message: translate("form.error.required") };
  if (issue.code === "too_small" && issue.type === "number") return { message: translate("form.error.min", { x: String(issue.minimum) }) };
  if (issue.code === "too_big" && issue.type === "number") return { message: translate("form.error.max", { x: String(issue.maximum) }) };
  return { message: translate("form.error.invalid") };
});
