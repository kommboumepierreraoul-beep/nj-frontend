import type { Notification } from "./types";

/** Écrans retirés de l'application : d'anciennes notifications y mènent encore. */
const REMOVED = /^\/(flow-analytics|purchase-orders|rfqs)(\/|$)/;

export function notificationLink(notification: Notification): string | null {
  const link = notification.data?.link;
  return typeof link === "string" && link.startsWith("/") && !REMOVED.test(link) ? link : null;
}
