// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { areAmountsLocked, isChoicePending, isPastValidity, isSettledByCreditNote, lineMargin, netCollected, nextStatuses } from "./utils.ts";

test("marge d'une ligne", () => {
  // 100 x 5000 - 10000 de remise - 100 x 20 x 85
  assert.equal(lineMargin({ quantity: "100", unit_price: "5000", discount_amount: "10000", purchase_unit_price: "20", purchase_exchange_rate: "85" }, false), 320000);
  assert.equal(lineMargin({ quantity: 2, unit_price: 10, purchase_unit_price: 4 }, true), 12);
  assert.equal(lineMargin({ quantity: 2, unit_price: 10, purchase_unit_price: "" }, true), null);
  assert.equal(lineMargin({ quantity: 2, unit_price: 10, purchase_unit_price: 4 }, false), null);
});

test("statuts suivants et verrou des montants", () => {
  assert.deepEqual(nextStatuses({ status: "CONFIRMEE", type: "MULTI_PRODUITS" }), ["EXPEDIEE", "ANNULEE"]);
  assert.deepEqual(nextStatuses({ status: "CONFIRMEE", type: "PRESTATION_SERVICE" }), ["LIVREE", "ANNULEE"]);
  assert.deepEqual(nextStatuses({ status: "LIVREE", type: "MULTI_PRODUITS" }), []);
  assert.equal(areAmountsLocked({ payments: [{ is_voided: true }] }), false);
  assert.equal(areAmountsLocked({ payments: [{ is_voided: true }, { is_voided: false }] }), true);
});

test("soldée par avoir : seulement si l'encaissé net ne couvre pas le total", () => {
  const payments = [
    { direction: "ENCAISSEMENT" as const, amount: 1000, is_voided: false },
    { direction: "REMBOURSEMENT" as const, amount: 200, is_voided: false },
    { direction: "ENCAISSEMENT" as const, amount: 500, is_voided: true },
  ];
  assert.equal(netCollected(payments), 800);
  assert.equal(isSettledByCreditNote({ payment_status: "PAYEE", credited_amount: 200, total_amount: 1000, payments }), true);
  assert.equal(isSettledByCreditNote({ payment_status: "PAYEE", credited_amount: 200, total_amount: 800, payments }), false);
});

test("validité : le dernier jour compte encore", () => {
  assert.equal(isPastValidity("2026-12-26T00:00:00.000000Z", "2026-12-26"), false);
  assert.equal(isPastValidity("2026-12-26T00:00:00.000000Z", "2026-12-27"), true);
  assert.equal(isPastValidity(null, "2026-12-27"), false);
});

test("choix en attente : comparatif sans offre retenue", () => {
  assert.equal(isChoicePending({ type: "PRODUIT_UNIQUE_MULTI_CHOIX", total_amount: 0 }), true);
  assert.equal(isChoicePending({ type: "PRODUIT_UNIQUE_MULTI_CHOIX", total_amount: 900 }), false);
  assert.equal(isChoicePending({ type: "MULTI_PRODUITS", total_amount: 0 }), false);
});
