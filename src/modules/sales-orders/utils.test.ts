// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { areAmountsLocked, isChoicePending, isPastValidity, lineMargin, netCollected, nextStatuses, nextStep, proposedPayment } from "./utils.ts";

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
  assert.equal(areAmountsLocked({ status: "CONFIRMEE", payments: [{ is_voided: true }] }), false);
  assert.equal(areAmountsLocked({ status: "CONFIRMEE", payments: [{ is_voided: true }, { is_voided: false }] }), true);
  assert.equal(areAmountsLocked({ status: "LIVREE", payments: [] }), true);
});

test("encaissé net : remboursements déduits, mouvements annulés exclus", () => {
  const payments = [
    { direction: "ENCAISSEMENT" as const, amount: 1000, is_voided: false },
    { direction: "REMBOURSEMENT" as const, amount: 200, is_voided: false },
    { direction: "ENCAISSEMENT" as const, amount: 500, is_voided: true },
  ];
  assert.equal(netCollected(payments), 800);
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

test("mouvement proposé selon ce qui est dû et encaissé", () => {
  const order = { status: "CONFIRMEE" as const, payment_status: "NON_PAYEE" as const, type: "MULTI_PRODUITS" as const, total_amount: 1000, payments: [] };
  const paid = [{ direction: "ENCAISSEMENT" as const, amount: 1000, is_voided: false }];
  assert.equal(proposedPayment(order), "ENCAISSEMENT");
  assert.equal(proposedPayment({ ...order, type: "PRODUIT_UNIQUE_MULTI_CHOIX", total_amount: 0 }), null);
  assert.equal(proposedPayment({ ...order, payment_status: "PAYEE", payments: paid }), "REMBOURSEMENT");
  assert.equal(proposedPayment({ ...order, status: "ANNULEE" }), null);
  assert.equal(proposedPayment({ ...order, status: "ANNULEE", payments: paid }), "REMBOURSEMENT");
});

test("étape suivante selon l'état, les droits et ce qui est dû", () => {
  const order = { status: "BROUILLON" as const, payment_status: "NON_PAYEE" as const, type: "MULTI_PRODUITS" as const, total_amount: 1000, payments: [] };
  const all = { manage: true, managePayments: true, issue: true };
  const paid = { payment_status: "PAYEE" as const, payments: [{ direction: "ENCAISSEMENT" as const, amount: 1000, is_voided: false }] };
  const comparison = { ...order, type: "PRODUIT_UNIQUE_MULTI_CHOIX" as const, total_amount: 0 };

  assert.equal(nextStep(order, false, all), "PROFORMA");
  assert.equal(nextStep(order, true, all), "STATUT");
  assert.equal(nextStep(comparison, false, all), "PROFORMA");
  assert.equal(nextStep({ ...comparison, status: "PROFORMA_ENVOYEE" }, true, all), "CHOIX");
  assert.equal(nextStep({ ...order, status: "PROFORMA_ENVOYEE" }, true, all), "STATUT");
  assert.equal(nextStep({ ...order, status: "CONFIRMEE" }, true, all), "ENCAISSEMENT");
  assert.equal(nextStep({ ...order, status: "CONFIRMEE" }, true, { ...all, managePayments: false }), "STATUT");
  assert.equal(nextStep({ ...order, status: "CONFIRMEE", payment_status: "PARTIELLEMENT_PAYEE" }, true, all), "STATUT");
  assert.equal(nextStep({ ...order, ...paid, status: "EXPEDIEE" }, true, all), "STATUT");
  assert.equal(nextStep({ ...order, status: "LIVREE", payment_status: "PARTIELLEMENT_PAYEE" }, true, all), "ENCAISSEMENT");
  assert.equal(nextStep({ ...order, ...paid, status: "LIVREE" }, true, all), null);
  assert.equal(nextStep({ ...order, ...paid, status: "ANNULEE" }, true, all), "REMBOURSEMENT");
  assert.equal(nextStep({ ...order, status: "ANNULEE" }, true, all), null);
  assert.equal(nextStep(order, false, { manage: false, managePayments: false, issue: false }), null);
});
