// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { areAmountsLocked, lineMargin, nextStatuses, suggestedRate } from "./utils.ts";

test("marge d'une ligne", () => {
  // 100 x 5000 - 10000 de remise - 100 x 20 x 85
  assert.equal(lineMargin({ quantity: "100", unit_price: "5000", discount_amount: "10000", purchase_unit_price: "20", purchase_exchange_rate: "85" }, false), 320000);
  assert.equal(lineMargin({ quantity: 2, unit_price: 10, purchase_unit_price: 4 }, true), 12);
  assert.equal(lineMargin({ quantity: 2, unit_price: 10, purchase_unit_price: "" }, true), null);
  assert.equal(lineMargin({ quantity: 2, unit_price: 10, purchase_unit_price: 4 }, false), null);
});

test("taux proposé", () => {
  assert.equal(suggestedRate({ code: "CNY", latest_rate_to_xaf: "85" }, { code: "XAF" }), 85);
  assert.equal(suggestedRate({ code: "USD", latest_rate_to_xaf: "600" }, { code: "EUR", latest_rate_to_xaf: "655.957" }), 0.914694);
  assert.equal(suggestedRate({ code: "CNY", latest_rate_to_xaf: null }, { code: "XAF" }), null);
});

test("statuts suivants et verrou des montants", () => {
  assert.deepEqual(nextStatuses({ status: "CONFIRMEE", type: "MULTI_PRODUITS" }), ["EXPEDIEE", "ANNULEE"]);
  assert.deepEqual(nextStatuses({ status: "CONFIRMEE", type: "PRESTATION_SERVICE" }), ["LIVREE", "ANNULEE"]);
  assert.deepEqual(nextStatuses({ status: "LIVREE", type: "MULTI_PRODUITS" }), []);
  assert.equal(areAmountsLocked({ payments: [{ is_voided: true }] }), false);
  assert.equal(areAmountsLocked({ payments: [{ is_voided: true }, { is_voided: false }] }), true);
});
