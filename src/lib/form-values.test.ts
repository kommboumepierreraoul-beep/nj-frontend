// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { clearedToNull, localDate, localDateTime } from "./form-values.ts";

test("heure locale proposée, instant exact envoyé", () => {
  const now = new Date(2026, 11, 26, 0, 30);
  assert.equal(localDateTime(now), "2026-12-26T00:30");
  assert.equal(localDate(now), "2026-12-26");
  assert.equal(new Date(localDateTime(now)).getTime(), now.getTime());
});

test("champs vidés : null, sans toucher aux zéros ni aux autres champs", () => {
  const values: { phone?: string; city?: string; weight?: number; name: string; other?: string } = { phone: "", weight: 0, name: "A", other: "" };
  assert.deepEqual(clearedToNull(values, ["phone", "city", "weight"]), { phone: null, city: null, weight: 0, name: "A", other: "" });
});
