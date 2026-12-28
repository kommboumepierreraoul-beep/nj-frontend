// Lancer : npm test
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { isUuid } from "../../lib/uuid.ts";

// Node ne connaît pas l'alias « @/ » du projet.
registerHooks({ resolve: (specifier, context, next) => next(specifier.startsWith("@/") ? new URL(`../../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context) });

test("clé de paiement : gardée pour le même mouvement, changée si le mouvement change ou après un succès", async () => {
  const { nextAttempt } = await import("./payment-attempt.ts");
  const payment = { direction: "ENCAISSEMENT", amount: 5000, payment_method: "ESPECES" } as const;
  const first = nextAttempt(null, payment);
  assert.ok(isUuid(first.key));
  assert.equal(nextAttempt(first, { ...payment }).key, first.key);
  assert.notEqual(nextAttempt(first, { ...payment, amount: 5001 }).key, first.key);
  assert.notEqual(nextAttempt(first, { ...payment, direction: "REMBOURSEMENT" }).key, first.key);
  assert.notEqual(nextAttempt(first, { ...payment, payment_method: "WAVE" }).key, first.key);
  assert.notEqual(nextAttempt(null, payment).key, first.key);
});
