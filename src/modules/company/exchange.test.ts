// Lancer : npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { appliedRates } from "./exchange.ts";

const round = (value: number | null) => (value === null ? null : Number(value.toFixed(8)));

test("marge : toujours en faveur de l'agence", () => {
  const cny = appliedRates("84.00000000", { margin_percent: "5.00" });
  assert.equal(round(cny.purchase), 88.2);
  assert.equal(Math.round(1000 * cny.purchase!), 88200);
  const usd = appliedRates(605, { margin_percent: 5 });
  assert.equal(round(usd.sale), 574.75);
  assert.equal(Number((100000 / usd.sale!).toFixed(2)), 173.99);
  assert.deepEqual(appliedRates(84, {}), { purchase: 84, sale: 84 });
});

test("taux précis : le taux du marché n'est pas nécessaire", () => {
  assert.deepEqual(appliedRates(null, { margin_percent: null, purchase_rate: "90", sale_rate: "80" }), { purchase: 90, sale: 80 });
});

test("taux inconnu ou marge impossible : aucun montant", () => {
  assert.deepEqual(appliedRates(null, { margin_percent: 5 }), { purchase: null, sale: null });
  assert.deepEqual(appliedRates(84, { margin_percent: 100 }), { purchase: null, sale: null });
  assert.deepEqual(appliedRates(84, { margin_percent: -5 }), { purchase: null, sale: null });
});
