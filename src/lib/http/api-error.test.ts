// Lancer : npm test
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// Node ne connaît ni l'alias « @/ » du projet, ni les imports sans extension.
registerHooks({
  resolve: (specifier, context, next) =>
    next(specifier.startsWith("@/") ? new URL(`../../${specifier.slice(2)}.ts`, import.meta.url).href : /^\.\.?\/(.*\/)?[^./]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});

test("erreurs de l'API : attente lue dans le corps, puis dans l'en-tête ; code et solde gardés", async () => {
  const { ApiError } = await import("./api-error.ts");
  const login = ApiError.fromResponse(429, { message: "Réessayez dans 2 min.", retry_after: 95 }, null);
  assert.deepEqual([login.kind, login.message, login.retryAfterSeconds], ["rate_limited", "Réessayez dans 2 min.", 95]);
  assert.equal(ApiError.fromResponse(429, { message: "Trop de tentatives." }, "30").retryAfterSeconds, 30);
  assert.equal(ApiError.fromResponse(429, { message: "Trop de tentatives." }, null).retryAfterSeconds, undefined);

  const overpaid = ApiError.fromResponse(422, { message: "Trop-perçu", code: "payment_exceeds_balance", balance_due: 0 }, null);
  assert.deepEqual([overpaid.kind, overpaid.code, overpaid.balanceDue], ["validation", "payment_exceeds_balance", 0]);
});

test("aucune nouvelle tentative automatique après un 429", async () => {
  const [{ ApiError }, { createQueryClient }] = await Promise.all([import("./api-error.ts"), import("../../config/query-client.ts")]);
  const retry = createQueryClient().getDefaultOptions().queries?.retry as (count: number, error: Error) => boolean;
  assert.equal(retry(0, ApiError.fromResponse(429, null, null)), false);
  assert.equal(retry(0, ApiError.fromResponse(503, null, null)), true);
});
