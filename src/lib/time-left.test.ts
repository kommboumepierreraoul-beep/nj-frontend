// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { timeLeft } from "./time-left.ts";

test("temps restant : à la minute inférieure, jamais négatif", () => {
  const now = Date.parse("2026-12-28T10:00:00Z");
  assert.deepEqual(timeLeft("2026-12-29T10:00:00.000000Z", now), { hours: 24, minutes: 0 });
  assert.deepEqual(timeLeft("2026-12-28T11:30:59Z", now), { hours: 1, minutes: 30 });
  assert.deepEqual(timeLeft("2026-12-28T10:00:59Z", now), { hours: 0, minutes: 0 });
  assert.deepEqual(timeLeft("2026-12-28T09:00:00Z", now), { hours: 0, minutes: 0 });
});
