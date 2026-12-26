import { translate } from "@/i18n/translate";
import type { PlatformLog } from "./types";

/** Sur quoi porte l'action : nom de l'organisation, code de la devise ou adresse du compte. */
export function logTarget({ old_value, new_value }: PlatformLog): string {
  const value = { ...old_value, ...new_value };
  return String(value.name && value.document_prefix ? value.name : (value.code ?? value.email ?? value.name ?? "—"));
}

/** Libellé d'une action ou d'un évènement ; le code brut si on ne le connaît pas. */
export function eventLabel(code: string): string {
  const key = `badge.platform.${code}`;
  const label = translate(key);
  return label === key ? code : label;
}
