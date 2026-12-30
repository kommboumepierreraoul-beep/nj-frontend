import type { SessionItem } from "./types";

/** Noms génériques donnés avant que l'API ne reconnaisse l'appareil, ou quand elle n'y arrive pas. */
const UNKNOWN_NAMES = new Set(["api-token", "google-oauth", "essai"]);

const ACTIVE_MS = 5 * 60_000;

/** « Chrome · Windows » ; null si l'appareil n'est pas reconnu. */
export const deviceName = (session: Pick<SessionItem, "name">): string | null => (session.name && !UNKNOWN_NAMES.has(session.name) ? session.name : null);

export const isPhoneOrTablet = (name: string | null): boolean => /iPhone|iPad|Android/.test(name ?? "");

/** Sessions encore valables : celle en cours d'abord, puis les plus récemment utilisées. */
export function sortSessions(sessions: SessionItem[], now = Date.now()): SessionItem[] {
  const usedAt = (session: SessionItem) => Date.parse(session.last_used_at ?? session.created_at);
  return sessions
    .filter((session) => session.is_current || !session.expires_at || Date.parse(session.expires_at) > now)
    .sort((a, b) => Number(b.is_current) - Number(a.is_current) || usedAt(b) - usedAt(a));
}

/** « il y a 6 jours » ; null si l'appareil sert en ce moment. */
export function lastUsed(session: SessionItem, locale: string, now = Date.now()): string | null {
  const elapsed = now - Date.parse(session.last_used_at ?? session.created_at);
  if (session.is_current || elapsed < ACTIVE_MS) return null;
  const minutes = Math.floor(elapsed / 60_000);
  const [value, unit]: [number, Intl.RelativeTimeFormatUnit] = minutes < 60 ? [minutes, "minute"] : minutes < 1440 ? [Math.floor(minutes / 60), "hour"] : [Math.floor(minutes / 1440), "day"];
  return new Intl.RelativeTimeFormat(locale).format(-value, unit);
}
