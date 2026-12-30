// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { deviceName, isPhoneOrTablet, lastUsed, sortSessions } from "./sessions.ts";

const now = Date.parse("2026-12-30T12:00:00Z");
const session = (id: string, lastUsedAt: string | null, extra = {}) => ({ id, name: "Chrome · Windows", is_current: false, last_used_at: lastUsedAt, ip_address: null, expires_at: "2027-01-20T00:00:00Z", created_at: "2026-12-20T08:00:00Z", ...extra });

test("session en cours d'abord, puis les plus récentes ; les sessions terminées disparaissent", () => {
  const list = [session("vieille", "2026-12-21T08:00:00Z"), session("jamais", null), session("finie", "2026-12-29T08:00:00Z", { expires_at: "2026-12-30T11:00:00Z" }), session("récente", "2026-12-30T11:00:00Z"), session("ici", "2026-12-01T08:00:00Z", { is_current: true })];
  assert.deepEqual(sortSessions(list, now).map(({ id }) => id), ["ici", "récente", "vieille", "jamais"]);
});

test("nom et type d'appareil", () => {
  for (const name of ["api-token", "google-oauth", "essai", ""]) assert.equal(deviceName({ name }), null);
  assert.equal(deviceName({ name: "Safari · iPhone" }), "Safari · iPhone");
  assert.equal(isPhoneOrTablet("Safari · iPhone"), true);
  assert.equal(isPhoneOrTablet("Chrome · Windows"), false);
  assert.equal(isPhoneOrTablet(null), false);
});

test("dernière utilisation", () => {
  assert.equal(lastUsed(session("a", "2026-12-30T11:57:00Z"), "fr-FR", now), null);
  assert.equal(lastUsed(session("a", "2026-12-30T11:50:00Z"), "fr-FR", now), "il y a 10 minutes");
  assert.equal(lastUsed(session("a", "2026-12-24T08:00:00Z"), "fr-FR", now), "il y a 6 jours");
  assert.equal(lastUsed(session("a", "2026-12-24T08:00:00Z"), "en-US", now), "6 days ago");
});
