/** Date et heure locales au format d'un champ `datetime-local` ; `toISOString()` donnerait l'heure UTC. */
export function localDateTime(date = new Date()): string {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** Jour local au format d'un champ `date`. */
export function localDate(date = new Date()): string {
  return localDateTime(date).slice(0, 10);
}

/** Un champ vidé doit être effacé : null est envoyé, alors que undefined laisserait l'ancienne valeur. */
export function clearedToNull<T extends object, K extends keyof T>(values: T, fields: readonly K[]) {
  const cleared = fields.filter((field) => values[field] === undefined || values[field] === "").map((field) => [field, null]);
  return { ...values, ...Object.fromEntries(cleared) } as Omit<T, K> & { [P in K]: T[P] | null };
}
